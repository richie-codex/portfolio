# Appiah Richmond Junior Portfolio Platform

**Live Website:** [https://portfolio-three-sage-87.vercel.app/](https://portfolio-three-sage-87.vercel.app/)

Personal portfolio, gated contact portal, project showcase, live vlog/blog, and full Admin CMS built for **Appiah Richmond Junior** (Level 300, BSc. Information Technology Education at University of Skills Training and Entrepreneurial Development, USTED).

## Deploying Free on Vercel + Neon PostgreSQL

1. **Create a free Neon PostgreSQL database:**
   - Sign in at [neon.tech](https://neon.tech) and create a project.
   - Copy the PostgreSQL connection string (`postgresql://...sslmode=require`).

2. **Deploy on Vercel:**
   - Sign in at [vercel.com](https://vercel.com) with GitHub (`richie-codex`) and import `richie-codex/portfolio`.
   - Set **Environment Variables**:
     - `DATABASE_URL` = your Neon PostgreSQL connection string
     - `SESSION_SECRET` = a long random 32+ character secret
     - `ADMIN_USERNAME` = `richie@gmail.com`
     - `ADMIN_PASSWORD` = your strong admin password
     - `SMTP_HOST` = `smtp.gmail.com`
     - `SMTP_PORT` = `587`
     - `SMTP_USER` = `appiahrichmondjunior26@gmail.com`
     - `SMTP_PASS` = your 16-character Google App Password
     - `NOTIFICATION_TO_EMAIL` = `appiahrichmondjunior26@gmail.com`
   - Vercel automatically executes `npm run vercel-build` (`prisma generate && prisma db push && next build`).

## Owner Administration and Maintenance Guide

### Routine Updates (No Code Edits Needed)
Sign in at `https://portfolio-three-sage-87.vercel.app/admin/login`:
- **Projects:** Add, edit, reorder, or attach live system links, images, files, and audio recordings.
- **Pictures, Videos and Blog:** Publish photos, live videos, audio recordings, and documents. Every published post automatically updates `/sitemap.xml` for Google.
- **About and CV:** Update your Bio, CV Summary, USTED Courses, Technical Skills, Experience, and Admin-only CV download/print.
- **Alerts, Users & Messages:** Monitor registered users, activity logs, unread notifications, and reply directly to client messages inside their Client Portal.
- **Settings:** Change your profile picture, public email/phone, GitHub/LinkedIn/TikTok URLs, Gmail App Password, notification toggles, and your Admin login username/email and password.

### Keeping Code & Dependencies Healthy
- Never commit `.env` or database credentials to GitHub (already excluded in `.gitignore`).
- Check **Vercel -> Deployments** and **Neon Console** monthly for usage/logs.
- Whenever updating packages or pushing new features locally, run `npx tsc --noEmit && npm run lint` before `git push origin main`.
