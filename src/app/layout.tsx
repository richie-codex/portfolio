// Root layout configuring Google Fonts, SEO metadata, Schema.org Person JSON-LD, and global navigation
import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getPublicSiteProfile } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { HeaderAuthSlot } from "@/components/HeaderAuthSlot";
import { Footer } from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Dynamic root metadata optimizing personal search recognition across Google, Safari, and social platforms
export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublicSiteProfile();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${profile.fullName} | ${profile.headline}`,
      template: `%s | ${profile.fullName}`,
    },
    description: `${profile.fullName}, ${profile.academicLevel} at ${profile.university}. ${profile.headline}. Founder of NEXTMOVE FASHION.`,
    keywords: [
      profile.fullName,
      "Appiah Richmond Junior",
      "USTED",
      "University of Skills Training and Entrepreneurial Development",
      "BSc Information Technology Education",
      "Software Developer Ghana",
      "Web Designer",
      "IT Instructor",
      "NEXTMOVE FASHION",
      "richie-codex",
    ],
    authors: [{ name: profile.fullName }],
    creator: profile.fullName,
    openGraph: {
      type: "profile",
      title: `${profile.fullName} | ${profile.headline}`,
      description: `${profile.subHeadline}. Explore live systems, CV credentials, and vlog updates.`,
      siteName: profile.fullName,
      images: [
        {
          url: profile.profileImageUrl,
          width: 800,
          height: 800,
          alt: profile.fullName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${profile.fullName} | ${profile.headline}`,
      description: profile.subHeadline,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getPublicSiteProfile();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  // Structured Schema.org Person graph so Google and other browsers identify Appiah Richmond Junior accurately
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    url: siteUrl,
    image: `${siteUrl}${profile.profileImageUrl}`,
    jobTitle: profile.headline,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: profile.university,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location,
    },
    sameAs: [profile.githubUrl, profile.linkedinUrl, profile.websiteUrl].filter(
      Boolean
    ),
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-slate-900">
        {/* Structured search engine identity graph */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <Suspense
          fallback={
            <header className="sticky top-0 z-50 w-full bg-[#15803D] text-white shadow-sm">
              <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
                <span className="text-base font-bold tracking-wide text-white sm:text-lg">
                  {profile.fullName}
                </span>
              </div>
            </header>
          }
        >
          <Navbar
            brandName={profile.fullName}
            authSlot={
              <Suspense
                fallback={
                  <span className="text-xs text-slate-200">Loading...</span>
                }
              >
                <HeaderAuthSlot />
              </Suspense>
            }
          />
        </Suspense>

        <main className="flex-1 bg-white">{children}</main>

        <Footer profile={profile} />
      </body>
    </html>
  );
}
