# Appiah Richmond Junior Portfolio Platform

Personal portfolio, gated contact portal, project showcase, live vlog/blog, and full Admin CMS built for **Appiah Richmond Junior** (Level 300, BSc. Information Technology Education at University of Skills Training and Entrepreneurial Development, USTED).

## Deploying Free on Vercel + Neon PostgreSQL

1. **Create a free Neon PostgreSQL database:**
   - Sign in at [neon.tech](https://neon.tech) (free tier) and create a project.
   - Copy your PostgreSQL connection string (`postgresql://...sslmode=require`).

2. **Deploy on Vercel:**
   - Sign in at [vercel.com](https://vercel.com) with GitHub (`richie-codex`) and import `richie-codex/portfolio`.
   - In **Environment Variables**, add:
     - `DATABASE_URL` = your Neon PostgreSQL connection string
     - `SESSION_SECRET` = a long random string
     - `ADMIN_USERNAME` = `richie@gmail.com`
     - `ADMIN_PASSWORD` = your chosen strong admin password
     - `SMTP_HOST` = `smtp.gmail.com`
     - `SMTP_PORT` = `587`
     - `SMTP_USER` = `appiahrichmondjunior26@gmail.com`
     - `SMTP_PASS` = your 16-character Google App Password (for real Gmail notifications)
     - `NOTIFICATION_TO_EMAIL` = `appiahrichmondjunior26@gmail.com`
   - Click **Deploy**. The `vercel-build` script automatically runs `prisma generate`, `prisma db push`, and `next build`.

3. **Connect a Custom Domain & Submit to Google Search Console:**
   - Add your custom domain later under **Vercel -> Project Settings -> Domains** and set `NEXT_PUBLIC_SITE_URL` to your domain.
   - Open [Google Search Console](https://search.google.com/search-console), verify your live URL, and submit `/sitemap.xml`.

## Running Locally with Neon

Paste your Neon `DATABASE_URL` into `.env`, then run:
```bash
npx prisma generate
npx prisma db push
npm run build
npm run start
```
