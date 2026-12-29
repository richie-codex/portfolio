// Zod validation schemas ensuring every form input matches its expected data type and constraints
import { z } from "zod";

// Client registration schema requiring name, phone number, email, and password
export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must not exceed 100 characters."),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9\s()-]{7,20}$/, "Enter a valid phone number."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(128, "Password must not exceed 128 characters."),
});

// Client sign-in schema requiring email and password
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

// Admin login schema requiring username and password
export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, "Username is required."),
  password: z.string().min(1, "Password is required."),
});

// Client message schema for portal and contact communications
export const messageSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(2, "Subject must be at least 2 characters.")
    .max(140, "Subject must not exceed 140 characters."),
  body: z
    .string()
    .trim()
    .min(4, "Message must be at least 4 characters.")
    .max(3000, "Message must not exceed 3000 characters."),
});

// Blog and vlog comment schema for signed-in users
export const commentSchema = z.object({
  postId: z.coerce.number().int().positive("Invalid post selection."),
  body: z
    .string()
    .trim()
    .min(2, "Comment must be at least 2 characters.")
    .max(1200, "Comment must not exceed 1200 characters."),
});

// Project creation and update schema supporting photo, live URL, repository, and downloadable file
export const projectSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  title: z.string().trim().min(2, "Project title is required.").max(120),
  slug: z.string().trim().min(2, "Project slug is required.").max(120),
  category: z.string().trim().min(2, "Category is required.").max(80),
  summary: z.string().trim().min(5, "Summary is required.").max(600),
  techStack: z.string().trim().min(2, "Tech stack is required.").max(250),
  imageUrl: z.string().trim().max(500).optional().default(""),
  liveUrl: z.string().trim().max(500).optional().default(""),
  repoUrl: z.string().trim().max(500).optional().default(""),
  fileUrl: z.string().trim().max(500).optional().default(""),
  audioUrl: z.string().trim().max(500).optional().default(""),
  featured: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0),
});

// Blog and vlog post creation and update schema supporting photos, live videos, and files
export const blogPostSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  title: z.string().trim().min(2, "Post title is required.").max(160),
  slug: z.string().trim().min(2, "Post slug is required.").max(160),
  summary: z.string().trim().min(5, "Summary is required.").max(500),
  content: z.string().trim().min(10, "Content is required.").max(10000),
  mediaType: z.enum(["image", "video", "audio", "both"]).default("image"),
  imageUrl: z.string().trim().max(500).optional().default(""),
  videoUrl: z.string().trim().max(500).optional().default(""),
  audioUrl: z.string().trim().max(500).optional().default(""),
  fileUrl: z.string().trim().max(500).optional().default(""),
  published: z.boolean().optional().default(true),
});
