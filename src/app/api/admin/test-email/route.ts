// Admin test email endpoint verifying live Gmail SMTP delivery
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { sendGmailMessage } from "@/lib/mailer";

export async function POST() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  const result = await sendGmailMessage({
    subject: "Portfolio Test Email Verification",
    text: "Your portfolio platform is connected to Gmail SMTP and ready to receive real user messages and sign-up alerts.",
  });

  if (result.status === "failed") {
    return NextResponse.json(
      {
        error: `Gmail delivery failed (${result.error}). Confirm 2-Step Verification and your 16-character Gmail App Password.`,
      },
      { status: 400 }
    );
  }

  if (result.status === "logged") {
    return NextResponse.json(
      {
        error:
          "Gmail App Password is not set yet. Save your 16-character Google App Password in Settings first.",
      },
      { status: 400 }
    );
  }

  if (result.status === "disabled") {
    return NextResponse.json(
      { error: "Email delivery mode is currently set to In App Notifications Only." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: `Test email sent successfully to ${result.target}.`,
  });
}
