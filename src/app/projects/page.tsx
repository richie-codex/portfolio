// Public Projects page listing every software system, web application, and NEXTMOVE FASHION
import type { Metadata } from "next";
import { getPublicProjects } from "@/lib/data";
import { ProjectShowcase } from "@/components/ProjectShowcase";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore software systems and web designs by Appiah Richmond Junior including Database System, Hostel Booking, Appointment Booking, Study Habit System, Library System, and NEXTMOVE FASHION.",
};

export default async function ProjectsPage() {
  const projects = await getPublicProjects();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-section mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Projects and Built Systems
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Select any project image below to open the live deployed system directly or inspect its technical summary.
        </p>
      </div>

      <ProjectShowcase projects={projects} enableFilter={true} />
    </div>
  );
}
