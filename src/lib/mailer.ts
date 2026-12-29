// Notification and Gmail SMTP mailer helper delivering real emails with fast timeouts
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

interface NotifyOptions {
  type: "signup" | "message" | "comment";
  title: string;
  summary: string;
  emailSubject: string;
  emailText: string;
  replyTo?: string;
}

// Send an email using Gmail SMTP settings configured in Admin Settings or environment variables
export async function sendGmailMessage(params: {
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<{ status: "sent" | "logged" | "failed" | "disabled"; target: string; error?: string }> {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  const mode = settings?.emailNotificationMode || "gmail_smtp";
  const targetEmail =
    settings?.notificationTargetEmail ||
    process.env.NOTIFICATION_TO_EMAIL ||
    "appiahrichmondjunior26@gmail.com";

  if (mode === "disabled") {
    return { status: "disabled", target: targetEmail };
  }

  const smtpUser = process.env.SMTP_USER || targetEmail;
  const smtpPass = (settings?.smtpAppPassword || process.env.SMTP_PASS || "").trim();

  if (mode === "gmail_smtp" && smtpPass.length > 0) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 8000,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"Appiah Portfolio" <${smtpUser}>`,
        to: targetEmail,
        replyTo: params.replyTo || smtpUser,
        subject: params.subject,
        text: params.text,
      });

      return { status: "sent", target: targetEmail };
    } catch (err) {
      const message = err instanceof Error ? err.message : "SMTP delivery error";
      console.error("[Mailer] Failed to deliver Gmail notification:", message);
      return { status: "failed", target: targetEmail, error: message };
    }
  }

  // Fallback preview log when App Password has not yet been entered
  console.info(
    `[Mailer Preview -> ${targetEmail}] ${params.subject}\n${params.text}`
  );
  return { status: "logged", target: targetEmail };
}

// Create an in-app admin notification and deliver a Gmail alert according to admin settings
export async function dispatchAdminNotification(
  options: NotifyOptions
): Promise<void> {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: 1 },
  });

  const isEventEnabled =
    !settings ||
    (options.type === "signup" && settings.notifyOnSignup) ||
    (options.type === "message" && settings.notifyOnMessage) ||
    (options.type === "comment" && settings.notifyOnComment);

  let emailStatus = "skipped";

  if (isEventEnabled) {
    const result = await sendGmailMessage({
      subject: options.emailSubject,
      text: options.emailText,
      replyTo: options.replyTo,
    });
    emailStatus = result.status;
  }

  await prisma.notification.create({
    data: {
      type: options.type,
      title: options.title,
      summary: options.summary,
      emailStatus,
      isRead: false,
    },
  });
}
