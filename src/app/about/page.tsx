// Public About page displaying profile details without decorative icons and restricting CV download to the Administrator
import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicProjects, getPublicSiteProfile } from "@/lib/data";
import { getAdminSession } from "@/lib/auth";
import { PrintCvButton } from "@/components/PrintCvButton";

export const metadata: Metadata = {
  title: "About",
  description:
    "Academic background, biography, courses, technical skills, and experience of Appiah Richmond Junior.",
};

// Render CV download and print controls exclusively when the signed-in Administrator is viewing
async function AdminOnlyCvControls({ cvFileUrl }: { cvFileUrl: string }) {
  const admin = await getAdminSession();
  if (!admin) {
    return null;
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <PrintCvButton />
      {cvFileUrl && (
        <a
          href={cvFileUrl}
          target="_blank"
          rel="noopener noreferrer"
          download
          className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:border-slate-900"
        >
          Download Uploaded CV
        </a>
      )}
    </div>
  );
}

export default async function AboutPage() {
  const [profile, projects] = await Promise.all([
    getPublicSiteProfile(),
    getPublicProjects(),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header card showing public About info without exposing direct contact or client CV controls */}
      <section className="animate-section print-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-5 sm:text-left">
            <img
              src={profile.profileImageUrl}
              alt={profile.fullName}
              className="h-24 w-24 rounded-full border-2 border-[#15803D] object-cover object-top sm:rounded-xl sm:border sm:border-slate-200"
            />
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {profile.fullName}
              </h1>
              {profile.headline && (
                <p className="mt-1 text-base font-semibold text-[#15803D]">
                  {profile.headline}
                </p>
              )}
              <p className="mt-2 text-xs text-slate-600">{profile.location}</p>
            </div>
          </div>

          <Suspense fallback={null}>
            <AdminOnlyCvControls cvFileUrl={profile.cvFileUrl} />
          </Suspense>
        </div>

        {(profile.cvSummary || profile.aboutBio) && (
          <div className="mt-6 border-t border-slate-200 pt-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Profile Summary
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {profile.cvSummary || profile.aboutBio}
            </p>
          </div>
        )}
      </section>

      {/* Education and Experience */}
      <section className="animate-section mt-8 grid gap-6 md:grid-cols-2">
        <div className="print-full rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Education</h2>
          <p className="mt-3 text-base font-bold text-slate-900">
            {profile.university}
          </p>
          <p className="mt-1 text-sm font-semibold text-[#F97316]">
            {profile.academicLevel}
          </p>
          {profile.aboutBio && (
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {profile.aboutBio}
            </p>
          )}
        </div>

        <div className="print-full rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Experience and Leadership
          </h2>
          {profile.experience.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Experience entries added by the administrator will display here.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {profile.experience.map((item, idx) => (
                <div
                  key={`${item.role}-${idx}`}
                  className="border-l-2 border-[#F97316] pl-3"
                >
                  <p className="text-sm font-bold text-slate-900">{item.role}</p>
                  <p className="text-xs font-semibold text-slate-700">
                    {item.organization} {item.period ? `(${item.period})` : ""}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Relevant University Coursework */}
      <section className="animate-section print-full mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Relevant University Coursework
        </h2>
        {profile.courses.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Coursework added by the administrator will appear here.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {profile.courses.map((course, idx) => (
              <div
                key={`${course.code}-${idx}`}
                className="rounded-lg border border-slate-200 bg-white px-4 py-3"
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-900">{course.code}</span>
                  <span className="text-[#F97316]">{course.level}</span>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  {course.title}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Skills and Built Systems Summary */}
      <section className="animate-section mt-8 grid gap-6 md:grid-cols-2">
        <div className="print-full rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Technical Skills</h2>
          {profile.skills.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Skills added by the administrator will appear here.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {profile.skills.map((group) => (
                <div key={group.group}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    {group.group}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="print-full rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Published Software and Web Projects
          </h2>
          {projects.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Projects added by the administrator will appear here.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {projects.map((project) => (
                <li
                  key={project.id}
                  className="rounded-lg border border-slate-200 bg-white p-3"
                >
                  <p className="text-sm font-bold text-slate-900">
                    {project.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{project.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
