// Gated Contact page requiring visitors to Create Account or Sign In before viewing contact details or messaging
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Lock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getPublicSiteProfile } from "@/lib/data";
import { getUserSession } from "@/lib/auth";
import { ContactDirectForm } from "@/components/ContactDirectForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Create Account or Sign In to contact Appiah Richmond Junior directly.",
};

// Dynamic contact gate checking user session behind Suspense
async function ContactAccessGate() {
  const [user, profile] = await Promise.all([
    getUserSession(),
    getPublicSiteProfile(),
  ]);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-[#F97316]">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Create Account or Sign In to Contact
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          To contact {profile.fullName}, please register an account with your name, phone number, email, and password, or sign in with your existing account.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/signup"
            className="inline-flex min-h-[44px] items-center rounded-md bg-[#F97316] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
          >
            Create Account
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:border-slate-900"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const whatsappClean = profile.whatsapp.replace(/[^0-9]/g, "");

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 shrink-0 text-[#15803D]" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Email Address
              </p>
              <a
                href={`mailto:${profile.email}`}
                className="block truncate text-sm font-bold text-slate-900 transition hover:text-[#15803D]"
              >
                {profile.email}
              </a>
            </div>
          </div>
        </div>

        <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <Phone className="h-5 w-5 shrink-0 text-[#F97316]" />
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Phone Number
              </p>
              <a
                href={`tel:${profile.phone}`}
                className="text-sm font-bold text-slate-900 transition hover:text-[#15803D]"
              >
                {profile.phone} ({profile.whatsapp})
              </a>
            </div>
          </div>
        </div>

        <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-5 w-5 shrink-0 text-[#15803D]" />
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                WhatsApp Direct Chat
              </p>
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-bold text-slate-900 underline transition hover:text-[#F97316]"
              >
                Message on WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 shrink-0 text-slate-900" />
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Location
              </p>
              <p className="text-sm font-bold text-slate-900">
                {profile.location}
              </p>
            </div>
          </div>
        </div>
      </div>

      <ContactDirectForm userName={user.name} />
    </div>
  );
}

export default async function ContactPage() {
  const profile = await getPublicSiteProfile();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-section mb-10">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Contact {profile.fullName}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Create Account or Sign In to view direct contact details and send real messages.
        </p>
      </div>

      <div className="animate-section">
        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Checking account session...
            </div>
          }
        >
          <ContactAccessGate />
        </Suspense>
      </div>
    </div>
  );
}
