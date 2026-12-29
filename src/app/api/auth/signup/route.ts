// Public client user registration endpoint creating an account, logging activity, and alerting admin
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validators";
import { setSessionCookie } from "@/lib/auth";
import { dispatchAdminNotification } from "@/lib/mailer";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export async function POST(request: Request) {
  try {
    await ensureDatabaseSeeded();
    const rawBody = await request.json();

    // Validate all registration fields against strict input type schemas
    const parsed = signupSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration details." },
        { status: 400 }
      );
    }

    const { name, phone, email, password } = parsed.data;

    // Prevent duplicate accounts for the same email address
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    // Hash the password using bcrypt before storing it in the database
    const passwordHash = await bcrypt.hash(password, 10);
    const createdUser = await prisma.user.create({
      data: {
        name,
        phone,
        email,
        passwordHash,
        lastLoginAt: new Date(),
      },
    });

    // Record the signup event in the admin supervision activity log
    await prisma.activityLog.create({
      data: {
        userId: createdUser.id,
        actorName: createdUser.name,
        action: "USER_SIGNUP",
        details: `Registered new client account (${createdUser.email}, ${createdUser.phone}).`,
      },
    });

    // Create an admin notification and trigger Gmail SMTP alert if enabled
    await dispatchAdminNotification({
      type: "signup",
      title: `New User Registered: ${createdUser.name}`,
      summary: `${createdUser.name} (${createdUser.email}, ${createdUser.phone}) created an account.`,
      emailSubject: `New Portfolio Sign Up: ${createdUser.name}`,
      emailText: [
        "A new user signed up on your portfolio platform.",
        `Name: ${createdUser.name}`,
        `Phone: ${createdUser.phone}`,
        `Email: ${createdUser.email}`,
        `Date: ${createdUser.createdAt.toISOString()}`,
      ].join("\n"),
    });

    // Issue the signed HTTP-only session cookie so the user enters the portal immediately
    await setSessionCookie("user", {
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email,
    });

    return NextResponse.json(
      {
        user: {
          id: createdUser.id,
          name: createdUser.name,
          email: createdUser.email,
          phone: createdUser.phone,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[API /auth/signup] Error:", error);
    return NextResponse.json(
      { error: "Unable to complete sign up right now." },
      { status: 500 }
    );
  }
}
