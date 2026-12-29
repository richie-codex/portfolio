# Portfolio & Personal Platform Requirements Specification

## 1. Identity & Purpose
- **Owner:** Appiah Richmond Junior
- **Academic Status:** Level 300 Student, BSc. Information Technology Education, University of Skills Training and Entrepreneurial Development (USTED)
- **Roles & Brand:** Software Developer, Web Designer, IT Instructor, Founder of NEXTMOVE FASHION
- **Location:** Kumasi, Ghana
- **Contact Email:** `appiahrichmondjunior26@gmail.com`
- **Contact Phone / WhatsApp:** `0597168759` (`+233 59 716 8759`)
- **GitHub:** `richie-codex` (plus editable social links for LinkedIn and other platforms)
- **Primary Goals:**
  1. Rank `Appiah Richmond Junior` clearly on Google, Safari, and other search engines.
  2. Showcase live deployable software projects and NEXTMOVE FASHION with clickable project images that open each live system directly.
  3. Serve as an interview-ready, printable/downloadable CV including editable USTED coursework.
  4. Provide an engaging Vlog/Blog with live-playing videos, images, and signed-in user comments.
  5. Provide a full Admin Dashboard to update all content, supervise users, track activity, receive in-app and Gmail notifications, and adjust site/email/profile settings.

## 2. Design & Content Rules
- **Color Palette:**
  - General background: White (`#FFFFFF`)
  - Navigation bar: Green (`#15803D`)
  - Hamburger menu button and drawer accent: Orange (`#F97316`)
  - Cards: Single-color surfaces only (no double-color or split-tone card fills)
- **Typography & Copy:**
  - Strictly no emojis anywhere in the interface or copy
  - Concise descriptions with no unnecessary hyphens
  - Fully responsive across mobile, tablet, and laptop viewports
  - Smooth CSS/UI transitions and animations across cards, sections, and modals
- **Inputs & Code Quality:**
  - Every form field uses its proper semantic HTML input type (`text`, `email`, `tel`, `password`, `url`, `file`, `textarea`) with client and server validation
  - Clear explanatory comments in every block of code for readability

## 3. Navigation & Public Routes (No Login Required)
Navbar (green) and orange hamburger menu contain:
- `Home` (`/`)
- `About` (`/about`)
- `Project` (`/projects`)
- `Blog` (`/blog`)
- `Contact` (`/contact`)

Additional auth/portal entry links:
- `Sign In` (`/login`), `Sign Up` (`/signup`), `Client Portal` (`/portal`), `Admin` (`/admin`)

### Public Feature Details
1. **Home (`/`):** Hero introduction with profile photo, primary roles, quick navigation to projects and CV, featured projects preview, and latest blog/vlog highlights.
2. **About & CV (`/about`):** Biography, USTED Level 300 BSc. Information Technology Education details, editable Relevant Coursework section, technical skills, IT Instructor & NEXTMOVE FASHION background, and Print / Download CV button.
3. **Projects (`/projects`):** Dedicated showcase for:
   - Database System
   - Hostel Booking
   - Appointment Booking
   - Study Habit System
   - Library System
   - Website / NEXTMOVE FASHION
   - Clicking a project image opens the project's live deployed URL directly (with a clean info modal when a live link is not yet attached).
4. **Blog & Vlog (`/blog` and `/blog/[slug]`):** Displays posts containing images and live-playing inline videos (`preload="metadata"`), plus comment display and signed-in comment submission.
5. **Contact (`/contact`):** Displays clickable Email, Phone (`tel:`), and WhatsApp contact actions, plus direct messaging access for signed-in users.

## 4. User Authentication & Client Portal (`/signup`, `/login`, `/portal`)
- **Sign Up:** Name (`text`), Phone Number (`tel`), Email (`email`), Password (`password`) with hashed password storage (`bcryptjs`).
- **Log In:** Email and Password with signed HTTP-only session cookie.
- **Client Portal (`/portal`):**
  - Displays the logged-in user's full name prominently.
  - Gives direct access to browse and watch Blog/Vlog posts and post comments.
  - Allows sending direct messages to Appiah Richmond Junior anytime and viewing sent messages and admin replies.

## 5. Admin Dashboard (`/admin/login`, `/admin`)
- **Admin Credentials:** Managed via `ADMIN_USERNAME` and `ADMIN_PASSWORD` environment variables and changeable anytime inside Admin Settings.
- **Content Management (Update Everything):**
  - Profile, Hero bio, About text, USTED Education, Relevant Coursework, Skills, and Social links
  - Projects CRUD (title, summary, category, image upload or URL, live URL, repository URL)
  - Blog/Vlog CRUD (title, summary, content, image upload or URL, video upload or URL)
- **Supervision, Activity & Notifications:**
  - Registered users table (name, phone, email, join date)
  - Activity log (signups, logins, comments, messages)
  - In-app notifications panel with unread/read status
  - Direct inbox to view and reply to user messages
  - Automatic Gmail email notifications via Nodemailer SMTP (with graceful local fallback logging when SMTP credentials are not yet set)
- **Admin Settings:**
  - Change admin profile picture (upload or URL)
  - Update contact phone, email, location, and social URLs
  - Configure Email Notification Type/Mode (Gmail SMTP, Local Log Preview, or Disabled) and per-event toggles (Signup, Message, Comment)
  - Update admin password

## 6. Architecture, Indexing & Deployment Strategy
- **Stack:** Next.js (App Router, TypeScript), Tailwind CSS, Prisma ORM + SQLite (for zero-friction local testing), Zod validation, `bcryptjs`, `nodemailer`.
- **Database Indexing:** Indexes on `User.email`, `Project.slug`, `BlogPost.slug`, `Comment.postId`, `Message.userId`, `ActivityLog.createdAt`, and `Notification.isRead`.
- **SEO & Search Engine Recognition:** Server-rendered metadata, `sitemap.xml`, `robots.txt`, OpenGraph tags, and Schema.org `Person`, `WebSite`, and `BlogPosting` JSON-LD.
- **Deployment Target:** Local test first on Windows laptop, then push to GitHub (`richie-codex`) and deploy on **Vercel** (free tier + free CDN edge caching + custom domain support). For cloud production persistence, Prisma datasource can be switched to a free PostgreSQL/Turso database and cloud media storage.
