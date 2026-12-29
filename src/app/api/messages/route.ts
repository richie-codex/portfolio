// Client messaging API allowing signed-in users to view their messages and send new inquiries
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserSession } from "@/lib/auth";
import { messageSchema } from "@/lib/validators";
import { dispatchAdminNotification } from "@/lib/mailer";

// Retrieve all messages sent by the currently signed-in client user
export async function GET() {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const messages = await prisma.message.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ messages });
}

// Submit a new message from the signed-in client user and notify the admin
export async function POST(request: Request) {
  try {
    const session = await getUserSession();
    if (!session) {
      return NextResponse.json(
        { error: "Please sign in before sending a message." },
        { status: 401 }
      );
    }

    const rawBody = await request.json();
    const parsed = messageSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid message details." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id: session.id } });
    if (!user) {
      return NextResponse.json({ error: "User account not found." }, { status: 404 });
    }

    // Store the message linked to the user account
    const createdMessage = await prisma.message.create({
      data: {
        userId: user.id,
        subject: parsed.data.subject,
        body: parsed.data.body,
      },
    });

    // Record message submission in the admin activity log
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        actorName: user.name,
        action: "MESSAGE_SENT",
        details: `Sent message: "${createdMessage.subject}".`,
      },
    });

    // Dispatch in-app notification and real Gmail alert with sender Reply-To header
    await dispatchAdminNotification({
      type: "message",
      title: `New Message from ${user.name}`,
      summary: `${createdMessage.subject} (${user.email}, ${user.phone})`,
      emailSubject: `Portfolio Message: ${createdMessage.subject}`,
      replyTo: user.email,
      emailText: [
        `From: ${user.name}`,
        `Email: ${user.email}`,
        `Phone: ${user.phone}`,
        `Subject: ${createdMessage.subject}`,
        "",
        createdMessage.body,
      ].join("\n"),
    });

    return NextResponse.json({ message: createdMessage }, { status: 201 });
  } catch (error) {
    console.error("[API /messages] Error:", error);
    return NextResponse.json(
      { error: "Unable to send message right now." },
      { status: 500 }
    );
  }
}
