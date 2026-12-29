// Admin sign-in and sign-out endpoints protecting the Admin Dashboard
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { adminLoginSchema } from "@/lib/validators";
import { clearSessionCookie, setSessionCookie } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

// Authenticate admin credentials against the hashed password stored in SiteSettings
export async function POST(request: Request) {
  try {
    await ensureDatabaseSeeded();
    const rawBody = await request.json();

    const parsed = adminLoginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
    if (!settings) {
      return NextResponse.json(
        { error: "Admin settings not initialized." },
        { status: 500 }
      );
    }

    const usernameMatches =
      parsed.data.username.trim().toUpperCase() ===
      settings.adminUsername.trim().toUpperCase();
    const passwordMatches = await bcrypt.compare(
      parsed.data.password,
      settings.adminPasswordHash
    );

    if (!usernameMatches || !passwordMatches) {
      return NextResponse.json(
        { error: "Invalid admin username or password." },
        { status: 401 }
      );
    }

    // Log admin login event in the supervision trail
    await prisma.activityLog.create({
      data: {
        actorName: settings.adminUsername,
        action: "ADMIN_LOGIN",
        details: "Administrator signed into the management dashboard.",
      },
    });

    await setSessionCookie("admin", {
      id: 1,
      name: settings.adminUsername,
    });

    return NextResponse.json({ ok: true, username: settings.adminUsername });
  } catch (error) {
    console.error("[API /admin/login] Error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}

// Clear the admin session cookie on logout
export async function DELETE() {
  await clearSessionCookie("admin");
  return NextResponse.json({ ok: true });
}
