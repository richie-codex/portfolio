"use client";

// Interactive white-card project showcase where every project image links to its live system
import { useMemo, useState } from "react";
import { ArrowUpRight, ExternalLink, FileDown, FolderGit2, X } from "lucide-react";

export interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  techStack: string;
  imageUrl: string;
  liveUrl: string;
  repoUrl: string;
  fileUrl: string;
  audioUrl: string;
  featured: boolean;
}

export function ProjectShowcase({
  projects,
  enableFilter = true,
}: {
  projects: ProjectItem[];
  enableFilter?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(null);

  // Build unique category filter buttons from loaded projects
  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  // Open live URL directly in a new tab when attached, otherwise open an animated preview modal
  function handleImageAction(project: ProjectItem) {
    if (project.liveUrl && project.liveUrl.trim().length > 0) {
      window.open(project.liveUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setPreviewProject(project);
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-base font-bold text-slate-900">
          No Projects Published Yet
        </p>
        <p className="mt-2 text-sm text-slate-600">
          Projects added by the administrator will appear here with clickable images, live links, and files.
        </p>
      </div>
    );
  }

  return (
    <div>
      {enableFilter && categories.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-md px-4 py-2 text-xs font-semibold transition duration-200 ${
                  active
                    ? "bg-[#F97316] text-white"
                    : "border border-slate-200 bg-white text-slate-800 hover:border-slate-400"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}

      {/* Responsive single-color white project card grid (no green fills in project section) */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map((project) => {
          const hasLiveUrl = Boolean(project.liveUrl && project.liveUrl.trim());
          const hasFileUrl = Boolean(project.fileUrl && project.fileUrl.trim());
          return (
            <article
              key={project.id}
              className="card-interactive flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              {/* Clickable project image serving as a direct link to the live system */}
              <button
                type="button"
                onClick={() => handleImageAction(project)}
                aria-label={
                  hasLiveUrl
                    ? `Open live ${project.title} system`
                    : `Preview ${project.title}`
                }
                className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-slate-200 bg-white text-left focus:outline-none focus:ring-2 focus:ring-[#F97316]"
              >
                <img
                  src={project.imageUrl || "/images/project-database.svg"}
                  alt={project.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-900 shadow-xs transition group-hover:border-[#F97316] group-hover:bg-[#F97316] group-hover:text-white">
                  {hasLiveUrl ? "Open System" : "Preview"}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </button>

              <div className="flex flex-1 flex-col bg-white p-5">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#F97316]">
                  {project.category}
                </span>
                <h3 className="mt-1.5 text-lg font-bold text-slate-900">
                  {project.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {project.summary}
                </p>
                <p className="mt-3 text-xs font-medium text-slate-500">
                  {project.techStack}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
                  {hasLiveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 transition hover:text-[#F97316]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Launch Live Site
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPreviewProject(project)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 transition hover:text-[#F97316]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View Details
                    </button>
                  )}

                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition hover:text-slate-900"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" />
                      Repository
                    </a>
                  )}

                  {hasFileUrl && (
                    <a
                      href={project.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F97316] transition hover:text-[#EA580C]"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      File
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Animated white-card modal for inspecting project summary and attachments */}
      {previewProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setPreviewProject(null)}
        >
          <div
            className="animate-modal w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div>
                <span className="text-xs font-semibold uppercase text-[#F97316]">
                  {previewProject.category}
                </span>
                <h3
                  id="project-modal-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {previewProject.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setPreviewProject(null)}
                className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="bg-white p-5">
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <img
                  src={previewProject.imageUrl}
                  alt={previewProject.title}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-700">
                {previewProject.summary}
              </p>
              <p className="mt-3 text-xs font-semibold text-slate-500">
                Stack: {previewProject.techStack}
              </p>
              {previewProject.audioUrl && (
                <div className="mt-4">
                  <audio controls preload="metadata" className="w-full">
                    <source src={previewProject.audioUrl} />
                  </audio>
                </div>
              )}
              {previewProject.fileUrl && (
                <a
                  href={previewProject.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#F97316] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
                >
                  <FileDown className="h-4 w-4" />
                  Download Attached File
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
