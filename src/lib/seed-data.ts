// Minimal idempotent initializer creating only the singleton SiteSettings record with zero dummy projects or posts
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SITE_DEFAULTS } from "@/config/site-defaults";

// In-process promise lock preventing concurrent calls inside the same worker
let seedInFlight: Promise<void> | null = null;

// Ensure the singleton SiteSettings row exists so Admin login and site configuration work immediately
export async function ensureDatabaseSeeded(): Promise<void> {
  if (!seedInFlight) {
    seedInFlight = runMinimalInit().finally(() => {
      seedInFlight = null;
    });
  }
  return seedInFlight;
}

async function runMinimalInit(): Promise<void> {
  const existingSettings = await prisma.siteSettings.findUnique({
    where: { id: 1 },
  });

  if (!existingSettings) {
    const adminUsername = process.env.ADMIN_USERNAME || "richie@gmail.com";
    const adminPassword =
      process.env.ADMIN_PASSWORD || crypto.randomBytes(16).toString("hex");
    const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

    try {
      await prisma.siteSettings.upsert({
        where: { id: 1 },
        update: {},
        create: {
          id: 1,
          fullName: SITE_DEFAULTS.fullName,
          headline: SITE_DEFAULTS.headline,
          subHeadline: SITE_DEFAULTS.subHeadline,
          university: SITE_DEFAULTS.university,
          academicLevel: SITE_DEFAULTS.academicLevel,
          location: SITE_DEFAULTS.location,
          email: SITE_DEFAULTS.email,
          phone: SITE_DEFAULTS.phone,
          whatsapp: SITE_DEFAULTS.whatsapp,
          githubUrl: SITE_DEFAULTS.githubUrl,
          linkedinUrl: SITE_DEFAULTS.linkedinUrl,
          tiktokUrl: SITE_DEFAULTS.tiktokUrl,
          websiteUrl: SITE_DEFAULTS.websiteUrl,
          profileImageUrl: SITE_DEFAULTS.profileImageUrl,
          cvFileUrl: SITE_DEFAULTS.cvFileUrl,
          aboutBio: SITE_DEFAULTS.aboutBio,
          cvSummary: SITE_DEFAULTS.cvSummary,
          skillsJson: "[]",
          coursesJson: "[]",
          experienceJson: "[]",
          emailNotificationMode: "gmail_smtp",
          notificationTargetEmail:
            process.env.NOTIFICATION_TO_EMAIL || SITE_DEFAULTS.email,
          notifyOnSignup: true,
          notifyOnMessage: true,
          notifyOnComment: true,
          adminUsername,
          adminPasswordHash,
        },
      });
    } catch {
      // Safe no-op if a parallel worker initializes the singleton row first
    }
  }
}
