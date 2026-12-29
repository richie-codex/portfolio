// Clean public Home page with mobile-first top profile picture, pure white layout, and single name presentation
import Link from "next/link";
import {
  getPublicBlogPosts,
  getPublicProjects,
  getPublicSiteProfile,
} from "@/lib/data";
import { ProjectShowcase } from "@/components/ProjectShowcase";

export default async function HomePage() {
  const [profile, projects, posts] = await Promise.all([
    getPublicSiteProfile(),
    getPublicProjects(),
    getPublicBlogPosts(),
  ]);

  const featuredProjects = projects.slice(0, 6);
  const latestPosts = posts.slice(0, 2);

  // Brief public summary rendered from Admin-provided bio or academic level
  const briefIntro =
    profile.aboutBio ||
    `${profile.academicLevel}. Explore featured projects, blog updates, and background information.`;

  return (
    <div className="bg-white">
      {/* Hero section: compact portrait at top on phones, right-aligned portrait on tablet/desktop */}
      <section className="animate-section border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-[1.3fr_0.7fr] md:gap-10 lg:px-8 lg:py-16">
          {/* Portrait card ordered first on mobile so photo sits cleanly on top before text */}
          <div className="order-first flex justify-center md:order-last md:justify-end">
            <div className="card-interactive h-28 w-28 overflow-hidden rounded-full border-2 border-[#15803D] bg-white p-1 sm:h-36 sm:w-36 md:h-64 md:w-64 md:rounded-2xl md:border md:border-slate-200 md:p-3 lg:h-72 lg:w-72">
              <div className="h-full w-full overflow-hidden rounded-full bg-white md:rounded-xl">
                <img
                  src={profile.profileImageUrl}
                  alt={profile.fullName}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          <div className="text-center md:text-left">
            <p className="inline-block rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-800">
              {profile.academicLevel}
            </p>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {profile.fullName}
            </h1>
            {profile.headline && (
              <p className="mt-2 text-base font-semibold text-[#15803D] sm:text-xl">
                {profile.headline}
              </p>
            )}
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base md:mx-0">
              {briefIntro}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link
                href="/projects"
                className="inline-flex min-h-[44px] items-center rounded-md bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition duration-200 hover:bg-slate-800"
              >
                View Projects
              </Link>
              <Link
                href="/about"
                className="inline-flex min-h-[44px] items-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition duration-200 hover:border-slate-900"
              >
                About Me
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects preview using pure white cards */}
      <section className="animate-section border-b border-slate-200 bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Featured Projects
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Select any project image to open the live system or view details.
              </p>
            </div>
            <Link
              href="/projects"
              className="text-sm font-semibold text-slate-900 transition hover:text-[#F97316]"
            >
              View All Projects
            </Link>
          </div>

          <ProjectShowcase projects={featuredProjects} enableFilter={false} />
        </div>
      </section>

      {/* Recent Blog and Vlog updates */}
      <section className="animate-section bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Latest Blog and Vlog
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Photos, live videos, audio recordings, and files published by the administrator.
              </p>
            </div>
            <Link
              href="/blog"
              className="text-sm font-semibold text-slate-900 transition hover:text-[#F97316]"
            >
              Open Blog and Vlog
            </Link>
          </div>

          {latestPosts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-base font-bold text-slate-900">
                No Blog or Vlog Posts Yet
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Updates published by the administrator will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {latestPosts.map((post) => (
                <article
                  key={post.id}
                  className="card-interactive overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  {post.imageUrl && (
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block overflow-hidden border-b border-slate-200"
                    >
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        loading="lazy"
                        className="aspect-[16/9] w-full object-cover transition duration-300 hover:scale-105"
                      />
                    </Link>
                  )}
                  <div className="p-5">
                    <span className="text-xs font-semibold uppercase text-[#F97316]">
                      {post.videoUrl ? "Video and Article" : "Article"}
                    </span>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="transition hover:text-[#15803D]"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {post.summary}
                    </p>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="mt-4 inline-block text-xs font-semibold text-slate-900 transition hover:text-[#F97316]"
                    >
                      Read and Watch
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
