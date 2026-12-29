// Clean site footer displaying public navigation, social handles, gated contact link, and admin entry
import Link from "next/link";
import type { ParsedSiteProfile } from "@/lib/data";

export function Footer({ profile }: { profile: ParsedSiteProfile }) {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <h2 className="text-base font-bold text-[#15803D]">{profile.fullName}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {profile.academicLevel} at {profile.university}.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">Quick Links</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
            <li>
              <Link href="/" className="transition hover:text-[#15803D]">
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition hover:text-[#15803D]">
                About
              </Link>
            </li>
            <li>
              <Link href="/projects" className="transition hover:text-[#15803D]">
                Project
              </Link>
            </li>
            <li>
              <Link href="/blog" className="transition hover:text-[#15803D]">
                Blog
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition hover:text-[#15803D]">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">Connect</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
            <li>
              <Link href="/contact" className="transition hover:text-[#15803D]">
                Create Account or Sign In to Contact
              </Link>
            </li>
            {profile.githubUrl && (
              <li>
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-[#15803D]"
                >
                  GitHub Profile
                </a>
              </li>
            )}
            {profile.linkedinUrl && (
              <li>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-[#15803D]"
                >
                  LinkedIn Profile
                </a>
              </li>
            )}
            {profile.tiktokUrl && (
              <li>
                <a
                  href={profile.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-[#15803D]"
                >
                  TikTok Profile
                </a>
              </li>
            )}
            <li className="pt-1">
              <Link
                href="/admin/login"
                className="text-xs font-semibold text-[#15803D] underline transition hover:text-[#F97316]"
              >
                Admin Dashboard
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        {profile.fullName}. Built for fast loading and search engine visibility.
      </div>
    </footer>
  );
}
