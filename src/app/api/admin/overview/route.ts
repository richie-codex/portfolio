// Admin supervision overview endpoint for users, activity logs, notifications, and messages
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

// Fetch complete management snapshot for the Admin Dashboard
export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  await ensureDatabaseSeeded();

  const [settings, projects, blogPosts, users, messages, activities, notifications] =
    await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: 1 } }),
      prisma.project.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.blogPost.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          comments: {
            orderBy: { createdAt: "desc" },
            include: { user: { select: { id: true, name: true, email: true } } },
          },
        },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          createdAt: true,
          lastLoginAt: true,
          _count: { select: { messages: true, comments: true } },
        },
      }),
      prisma.message.findMany({
        orderBy: { createdAt: "desc" },
        include: { user: { select: { id: true, name: true, email: true, phone: true } } },
      }),
      prisma.activityLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.notification.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

  // Strip the password hash before returning settings to the client UI
  const safeSettings = settings
    ? {
        fullName: settings.fullName,
        headline: settings.headline,
        subHeadline: settings.subHeadline,
        university: settings.university,
        academicLevel: settings.academicLevel,
        location: settings.location,
        email: settings.email,
        phone: settings.phone,
        whatsapp: settings.whatsapp,
        githubUrl: settings.githubUrl,
        linkedinUrl: settings.linkedinUrl,
        tiktokUrl: settings.tiktokUrl,
        websiteUrl: settings.websiteUrl,
        profileImageUrl: settings.profileImageUrl,
        cvFileUrl: settings.cvFileUrl,
        aboutBio: settings.aboutBio,
        cvSummary: settings.cvSummary,
        skillsJson: settings.skillsJson,
        coursesJson: settings.coursesJson,
        experienceJson: settings.experienceJson,
        emailNotificationMode: settings.emailNotificationMode,
        notificationTargetEmail: settings.notificationTargetEmail,
        hasSmtpPassword: Boolean(
          settings.smtpAppPassword || process.env.SMTP_PASS
        ),
        notifyOnSignup: settings.notifyOnSignup,
        notifyOnMessage: settings.notifyOnMessage,
        notifyOnComment: settings.notifyOnComment,
        adminUsername: settings.adminUsername,
      }
    : null;

  return NextResponse.json({
    settings: safeSettings,
    projects,
    blogPosts,
    users,
    messages,
    activities,
    notifications,
  });
}

// Mark notifications read or send an admin reply to a client message
export async function PATCH(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  const body = (await request.json()) as {
    action: "markNotificationsRead" | "replyMessage";
    messageId?: number;
    adminReply?: string;
  };

  if (body.action === "markNotificationsRead") {
    await prisma.notification.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "replyMessage" && body.messageId && body.adminReply?.trim()) {
    const updated = await prisma.message.update({
      where: { id: Number(body.messageId) },
      data: {
        adminReply: body.adminReply.trim(),
        repliedAt: new Date(),
        isRead: true,
      },
    });

    await prisma.activityLog.create({
      data: {
        actorName: admin.name,
        action: "ADMIN_REPLY",
        details: `Replied to message #${updated.id} (${updated.subject}).`,
      },
    });

    return NextResponse.json({ message: updated });
  }

  return NextResponse.json({ error: "Invalid action." }, { status: 400 });
}
