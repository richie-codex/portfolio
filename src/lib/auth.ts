// Signed HTTP-only cookie session helpers for both client users and the site admin
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { io } from "next/cache";

// Cookie names kept separate so admin and client portal sessions do not conflict
export const USER_COOKIE_NAME = "richie_user_session";
export const ADMIN_COOKIE_NAME = "richie_admin_session";

// Session lifetime set to 7 days in seconds
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

// Session payload stored inside the signed cookie
export interface SessionPayload {
  kind: "user" | "admin";
  id: number;
  name: string;
  email?: string;
  exp: number;
}

// Ephemeral runtime secret used only when SESSION_SECRET env var is omitted in local dev
let ephemeralSecret: string | null = null;

// Resolve the HMAC secret from environment variables without any hardcoded fallback secret
function getSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length > 0) {
    return process.env.SESSION_SECRET.trim();
  }
  if (!ephemeralSecret) {
    ephemeralSecret = crypto.randomBytes(32).toString("hex");
  }
  return ephemeralSecret;
}

// Create a base64url encoded token paired with an HMAC-SHA256 signature
function signToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${signature}`;
}

// Verify signature integrity and expiration before returning the decoded session payload
function verifyToken(
  token: string | undefined,
  expectedKind: "user" | "admin"
): SessionPayload | null {
  if (!token || !token.includes(".")) {
    return null;
  }

  const [body, signature] = token.split(".");
  if (!body || !signature) {
    return null;
  }

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");

  // Compare signatures in constant time to prevent timing attacks
  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as SessionPayload;
    if (
      parsed.kind !== expectedKind ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// Issue a signed HTTP-only cookie for either a client user or the admin
export async function setSessionCookie(
  kind: "user" | "admin",
  data: { id: number; name: string; email?: string }
): Promise<void> {
  const cookieStore = await cookies();
  const token = signToken({
    kind,
    id: data.id,
    name: data.name,
    email: data.email,
    exp: Date.now() + SESSION_MAX_AGE * 1000,
  });

  const cookieName = kind === "admin" ? ADMIN_COOKIE_NAME : USER_COOKIE_NAME;
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

// Remove the session cookie on sign out
export async function clearSessionCookie(kind: "user" | "admin"): Promise<void> {
  const cookieStore = await cookies();
  const cookieName = kind === "admin" ? ADMIN_COOKIE_NAME : USER_COOKIE_NAME;
  cookieStore.delete(cookieName);
}

// Read and verify the current client user session from cookies
export async function getUserSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  await io();
  const raw = cookieStore.get(USER_COOKIE_NAME)?.value;
  return verifyToken(raw, "user");
}

// Read and verify the current admin session from cookies
export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  await io();
  const raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyToken(raw, "admin");
}
