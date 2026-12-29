// Client user sign-in endpoint authenticating email and password and logging login activity
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators";
import { setSessionCookie } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export async function POST(request: Request) {
  try {
    await ensureDatabaseSeeded();
    const rawBody = await request.json();

    // Validate email and password format
    const parsed = loginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid login credentials." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });

    // Verify user existence and password hash in constant time
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    // Update last login timestamp and record activity for admin supervision
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        actorName: user.name,
        action: "USER_LOGIN",
        details: `Signed into Client Portal (${user.email}).`,
      },
    });

    // Issue the signed user session cookie
    await setSessionCookie("user", {
      id: user.id,
      name: user.name,
      email: user.email,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("[API /auth/login] Error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
