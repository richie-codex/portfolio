// Cached public data queries tagged for instant invalidation when Admin updates content
import { cacheTag, cacheLife } from "next/cache";
import { prisma } from "@/lib/prisma";
import { SITE_DEFAULTS } from "@/config/site-defaults";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface CourseItem {
  code: string;
  title: string;
  level: string;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  summary: string;
}

export interface ParsedSiteProfile {
  fullName: string;
  headline: string;
  subHeadline: string;
  university: string;
  academicLevel: string;
  location: string;
  email: string;
  phone: string;
  whatsapp: string;
  githubUrl: string;
  linkedinUrl: string;
  tiktokUrl: string;
  websiteUrl: string;
  profileImageUrl: string;
  cvFileUrl: string;
  aboutBio: string;
  cvSummary: string;
  skills: SkillGroup[];
  courses: CourseItem[];
  experience: ExperienceItem[];
}

// Parse JSON fields safely with typed fallback arrays
function safeParseJson<T>(raw: string | undefined | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// Fetch public site profile and CV data using Next.js 16 cache tags
export async function getPublicSiteProfile(): Promise<ParsedSiteProfile> {
  "use cache";
  cacheTag("site-settings");
  cacheLife("hours");

  await ensureDatabaseSeeded();
  const row = await prisma.siteSettings.findUnique({ where: { id: 1 } });

  return {
    fullName: row?.fullName || SITE_DEFAULTS.fullName,
    headline: row?.headline ?? SITE_DEFAULTS.headline,
    subHeadline: row?.subHeadline ?? SITE_DEFAULTS.subHeadline,
    university: row?.university || SITE_DEFAULTS.university,
    academicLevel: row?.academicLevel || SITE_DEFAULTS.academicLevel,
    location: row?.location || SITE_DEFAULTS.location,
    email: row?.email || SITE_DEFAULTS.email,
    phone: row?.phone || SITE_DEFAULTS.phone,
    whatsapp: row?.whatsapp || SITE_DEFAULTS.whatsapp,
    githubUrl: row?.githubUrl ?? SITE_DEFAULTS.githubUrl,
    linkedinUrl: row?.linkedinUrl ?? SITE_DEFAULTS.linkedinUrl,
    tiktokUrl: row?.tiktokUrl ?? SITE_DEFAULTS.tiktokUrl,
    websiteUrl: row?.websiteUrl ?? SITE_DEFAULTS.websiteUrl,
    profileImageUrl: row?.profileImageUrl || SITE_DEFAULTS.profileImageUrl,
    cvFileUrl: row?.cvFileUrl ?? SITE_DEFAULTS.cvFileUrl,
    aboutBio: row?.aboutBio ?? SITE_DEFAULTS.aboutBio,
    cvSummary: row?.cvSummary ?? SITE_DEFAULTS.cvSummary,
    skills: safeParseJson<SkillGroup[]>(row?.skillsJson, []),
    courses: safeParseJson<CourseItem[]>(row?.coursesJson, []),
    experience: safeParseJson<ExperienceItem[]>(row?.experienceJson, []),
  };
}

// Fetch all portfolio projects ordered by sortOrder for public display
export async function getPublicProjects() {
  "use cache";
  cacheTag("projects");
  cacheLife("hours");

  await ensureDatabaseSeeded();
  return prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

// Fetch published blog and vlog posts with comments
export async function getPublicBlogPosts() {
  "use cache";
  cacheTag("blog-posts");
  cacheLife("hours");

  await ensureDatabaseSeeded();
  return prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    include: {
      comments: {
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true },
          },
        },
      },
    },
  });
}

// Fetch a single published blog or vlog post by slug
export async function getPublicBlogPostBySlug(slug: string) {
  "use cache";
  cacheTag("blog-posts", `blog-post-${slug}`);
  cacheLife("hours");

  await ensureDatabaseSeeded();
  return prisma.blogPost.findFirst({
    where: { slug, published: true },
    include: {
      comments: {
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true },
          },
        },
      },
    },
  });
}
