// Admin settings update endpoint modifying profile, CV data, notification type, and credentials
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getAdminSession, setSessionCookie } from "@/lib/auth";

export async function PUT(request: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Admin access required." }, { status: 401 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updateData: Record<string, unknown> = {};

    // Copy allowed string profile and settings fields safely
    const stringFields = [
      "fullName",
      "headline",
      "subHeadline",
      "university",
      "academicLevel",
      "location",
      "email",
      "phone",
      "whatsapp",
      "githubUrl",
      "linkedinUrl",
      "tiktokUrl",
      "websiteUrl",
      "profileImageUrl",
      "cvFileUrl",
      "aboutBio",
      "cvSummary",
      "skillsJson",
      "coursesJson",
      "experienceJson",
      "emailNotificationMode",
      "notificationTargetEmail",
      "adminUsername",
    ];

    for (const field of stringFields) {
      if (typeof body[field] === "string") {
        updateData[field] = body[field].trim();
      }
    }

    // Copy boolean notification toggles
    for (const boolField of ["notifyOnSignup", "notifyOnMessage", "notifyOnComment"]) {
      if (typeof body[boolField] === "boolean") {
        updateData[boolField] = body[boolField];
      }
    }

    // Update the admin password hash only when a new password is explicitly entered
    if (typeof body.newAdminPassword === "string" && body.newAdminPassword.trim().length >= 4) {
      updateData.adminPasswordHash = await bcrypt.hash(body.newAdminPassword.trim(), 10);
    }

    // Save Gmail App Password only when entered so blank submits keep the existing password
    if (typeof body.newSmtpAppPassword === "string" && body.newSmtpAppPassword.trim().length > 0) {
      updateData.smtpAppPassword = body.newSmtpAppPassword.trim();
    }

    const updated = await prisma.siteSettings.update({
      where: { id: 1 },
      data: updateData,
    });

    // Refresh the admin session cookie if username changed so session remains active
    if (typeof updateData.adminUsername === "string" && updateData.adminUsername.length > 0) {
      await setSessionCookie("admin", {
        id: 1,
        name: updated.adminUsername,
      });
    }

    await prisma.activityLog.create({
      data: {
        actorName: admin.name,
        action: "ADMIN_SETTINGS_UPDATE",
        details: "Updated profile, CV, or notification settings.",
      },
    });

    // Immediately expire public cache so admin edits reflect across all pages right away
    revalidateTag("site-settings", { expire: 0 });
    revalidatePath("/", "layout");

    return NextResponse.json({ ok: true, fullName: updated.fullName });
  } catch (error) {
    console.error("[API /admin/settings] Error:", error);
    return NextResponse.json(
      { error: "Unable to save settings." },
      { status: 500 }
    );
  }
}
