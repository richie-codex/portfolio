# Appiah Richmond Junior Portfolio Platform

Personal portfolio, interview-ready CV, clickable project showcase, live vlog/blog, client messaging portal, and full Admin CMS built for **Appiah Richmond Junior** (Level 300, BSc. Information Technology Education at University of Skills Training and Entrepreneurial Development, USTED).

## Local Setup and Testing

1. **Install dependencies (already completed):**
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   ```
2. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Initial Admin Access:**
   - URL: `/admin/login`
   - Default Username: `RICHIE`
   - Default Password: `LORD`
   - Update your password, profile picture, courses, and email settings inside **Admin Dashboard -> Settings** before public deployment.

4. **Enable Live Gmail Notifications:**
   - Enable 2-Step Verification on `appiahrichmondjunior20@gmail.com`.
   - Create a Google App Password and set `SMTP_PASS` inside `.env`.
   - Without `SMTP_PASS`, notifications still save in the Admin Dashboard and print local email previews in the terminal.

## Deploying Free to Vercel and Connecting a Custom Domain

1. Push this repository to GitHub under `richie-codex`.
2. Connect the repository on [Vercel](https://vercel.com) (free Hobby tier with global CDN edge caching and automatic HTTPS).
3. For persistent cloud storage in production, switch `prisma/schema.prisma` datasource to a free cloud database (such as **Neon PostgreSQL** or **Supabase**) and configure your environment variables (`DATABASE_URL`, `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, `SMTP_USER`, `SMTP_PASS`).
4. Add your custom `.com` or `.dev` domain in Vercel Project Settings -> Domains, then submit `https://your-domain/sitemap.xml` in **Google Search Console** so Google and Safari recognize `Appiah Richmond Junior` quickly.
