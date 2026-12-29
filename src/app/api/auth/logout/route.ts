// Client sign-out endpoint clearing the user session cookie
import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  await clearSessionCookie("user");
  return NextResponse.json({ ok: true });
}
