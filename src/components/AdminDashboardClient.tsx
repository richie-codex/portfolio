"use client";

// Full-featured Admin Dashboard for content updates, user supervision, notifications, and settings
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AudioRecorderUpload } from "@/components/AudioRecorderUpload";
import {
  Activity,
  Bell,
  BookOpen,
  FileDown,
  FolderKanban,
  LogOut,
  Mail,
  Plus,
  Printer,
  Save,
  Settings,
  Trash2,
  Upload,
  Users,
} from "lucide-react";

interface CourseItem {
  code: string;
  title: string;
  level: string;
}

interface SkillGroup {
  group: string;
  items: string[];
}

interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  summary: string;
}

type AdminTab =
  | "overview"
  | "users"
  | "messages"
  | "projects"
  | "blog"
  | "profile"
  | "settings";

interface AdminData {
  settings: {
    fullName: string;
    headline: string;
    subHeadline: string;
    university: string;
    academicLevel: string;
    location: string;
    email: string;
    phone: string;
    whatsapp: string;
    githubUrl: string;
    linkedinUrl: string;
    tiktokUrl: string;
    websiteUrl: string;
    profileImageUrl: string;
    cvFileUrl: string;
    aboutBio: string;
    cvSummary: string;
    skillsJson: string;
    coursesJson: string;
    experienceJson: string;
    emailNotificationMode: string;
    notificationTargetEmail: string;
    hasSmtpPassword?: boolean;
    notifyOnSignup: boolean;
    notifyOnMessage: boolean;
    notifyOnComment: boolean;
    adminUsername: string;
  };
  projects: Array<{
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
    sortOrder: number;
  }>;
  blogPosts: Array<{
    id: number;
    slug: string;
    title: string;
    summary: string;
    content: string;
    mediaType: string;
    imageUrl: string;
    videoUrl: string;
    audioUrl: string;
    fileUrl: string;
    published: boolean;
    createdAt: string;
  }>;
  users: Array<{
    id: number;
    name: string;
    phone: string;
    email: string;
    createdAt: string;
    lastLoginAt: string | null;
    _count: { messages: number; comments: number };
  }>;
  messages: Array<{
    id: number;
    subject: string;
    body: string;
    adminReply: string;
    isRead: boolean;
    createdAt: string;
    user: { id: number; name: string; email: string; phone: string };
  }>;
  activities: Array<{
    id: number;
    actorName: string;
    action: string;
    details: string;
    createdAt: string;
  }>;
  notifications: Array<{
    id: number;
    type: string;
    title: string;
    summary: string;
    emailStatus: string;
    isRead: boolean;
    createdAt: string;
  }>;
}

export function AdminDashboardClient() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [newSmtpAppPassword, setNewSmtpAppPassword] = useState("");
  const [testingEmail, setTestingEmail] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  // Project editor form state
  const [projectForm, setProjectForm] = useState({
    id: 0,
    title: "",
    slug: "",
    category: "Web Application",
    summary: "",
    techStack: "",
    imageUrl: "/images/project-database.svg",
    liveUrl: "",
    repoUrl: "https://github.com/richie-codex",
    fileUrl: "",
    audioUrl: "",
    featured: true,
    sortOrder: 0,
  });

  // Blog and Vlog editor form state
  const [blogForm, setBlogForm] = useState({
    id: 0,
    title: "",
    slug: "",
    summary: "",
    content: "",
    mediaType: "both" as "image" | "video" | "audio" | "both",
    imageUrl: "",
    videoUrl: "",
    audioUrl: "",
    fileUrl: "",
    published: true,
  });

  // Fetch updated dashboard data after mutations
  const loadOverview = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/overview");
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = (await response.json()) as AdminData;
      setData(json);
    } catch {
      setErrorMessage("Unable to load admin dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview")
      .then(async (response) => {
        if (!active) return;
        if (response.status === 401) {
          router.push("/admin/login");
          return;
        }
        const json = (await response.json()) as AdminData;
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setErrorMessage("Unable to load admin dashboard data.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [router]);

  // Upload photo, video, audio recording, or document file and return its persisted URL
  async function uploadMediaFile(file: File): Promise<string | null> {
    setUploadingMedia(true);
    setErrorMessage("");
    setStatusMessage("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = await response.json();
      if (!response.ok) {
        setErrorMessage(json.error || "File upload failed.");
        return null;
      }
      setStatusMessage(`Uploaded ${file.name} successfully.`);
      return json.url as string;
    } catch {
      setErrorMessage("Network error while uploading file.");
      return null;
    } finally {
      setUploadingMedia(false);
    }
  }

  // Save updated profile, CV courses, contact details, and email settings
  async function saveSettings(event: React.FormEvent) {
    event.preventDefault();
    if (!data) return;
    setStatusMessage("");
    setErrorMessage("");

    const payload: Record<string, unknown> = {
      ...data.settings,
    };
    if (newAdminPassword.trim().length >= 4) {
      payload.newAdminPassword = newAdminPassword.trim();
    }
    if (newSmtpAppPassword.trim().length > 0) {
      payload.newSmtpAppPassword = newSmtpAppPassword.trim();
    }

    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const json = await response.json();
    if (!response.ok) {
      setErrorMessage(json.error || "Failed to save settings.");
      return;
    }

    setNewAdminPassword("");
    setNewSmtpAppPassword("");
    setStatusMessage("All settings and site content saved successfully.");
    await loadOverview();
  }

  // Send a test email to verify live Gmail SMTP configuration
  async function handleTestGmail() {
    setTestingEmail(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      const response = await fetch("/api/admin/test-email", { method: "POST" });
      const json = await response.json();
      if (!response.ok) {
        setErrorMessage(json.error || "Gmail test failed.");
      } else {
        setStatusMessage(json.message || "Test email sent.");
      }
    } catch {
      setErrorMessage("Network error while testing Gmail.");
    } finally {
      setTestingEmail(false);
    }
  }

  // Mark all admin notifications read
  async function markNotificationsRead() {
    await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "markNotificationsRead" }),
    });
    await loadOverview();
  }

  // Send admin reply to a registered user's message
  async function submitReply(messageId: number) {
    const reply = replyDrafts[messageId]?.trim();
    if (!reply) return;

    const response = await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "replyMessage",
        messageId,
        adminReply: reply,
      }),
    });
    if (response.ok) {
      setReplyDrafts((prev) => ({ ...prev, [messageId]: "" }));
      setStatusMessage("Reply sent to client portal.");
      await loadOverview();
    }
  }

  // Create or update a project
  async function handleSaveProject(event: React.FormEvent) {
    event.preventDefault();
    setStatusMessage("");
    setErrorMessage("");

    const method = projectForm.id > 0 ? "PUT" : "POST";
    const response = await fetch("/api/admin/projects", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        projectForm.id > 0 ? projectForm : { ...projectForm, id: undefined }
      ),
    });

    const json = await response.json();
    if (!response.ok) {
      setErrorMessage(json.error || "Unable to save project.");
      return;
    }

    setProjectForm({
      id: 0,
      title: "",
      slug: "",
      category: "Web Application",
      summary: "",
      techStack: "",
      imageUrl: "/images/project-database.svg",
      liveUrl: "",
      repoUrl: "https://github.com/richie-codex",
      fileUrl: "",
      audioUrl: "",
      featured: true,
      sortOrder: 0,
    });
    setStatusMessage("Project saved and published.");
    await loadOverview();
  }

  async function handleDeleteProject(id: number) {
    await fetch(`/api/admin/projects?id=${id}`, { method: "DELETE" });
    setStatusMessage("Project deleted.");
    await loadOverview();
  }

  // Create or update a blog or vlog post
  async function handleSaveBlog(event: React.FormEvent) {
    event.preventDefault();
    setStatusMessage("");
    setErrorMessage("");

    const method = blogForm.id > 0 ? "PUT" : "POST";
    const response = await fetch("/api/admin/blog", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        blogForm.id > 0 ? blogForm : { ...blogForm, id: undefined }
      ),
    });

    const json = await response.json();
    if (!response.ok) {
      setErrorMessage(json.error || "Unable to save blog post.");
      return;
    }

    setBlogForm({
      id: 0,
      title: "",
      slug: "",
      summary: "",
      content: "",
      mediaType: "both",
      imageUrl: "",
      videoUrl: "",
      audioUrl: "",
      fileUrl: "",
      published: true,
    });
    setStatusMessage("Blog and vlog post saved.");
    await loadOverview();
  }

  async function handleDeleteBlog(id: number) {
    await fetch(`/api/admin/blog?id=${id}`, { method: "DELETE" });
    setStatusMessage("Post deleted.");
    await loadOverview();
  }

  async function handleAdminLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-slate-600">
        Loading Admin Dashboard...
      </div>
    );
  }

  // Parse structured CV arrays safely for visual form editing without raw JSON
  const parsedCourses: CourseItem[] = (() => {
    try {
      return JSON.parse(data.settings.coursesJson || "[]") as CourseItem[];
    } catch {
      return [];
    }
  })();

  const parsedSkills: SkillGroup[] = (() => {
    try {
      return JSON.parse(data.settings.skillsJson || "[]") as SkillGroup[];
    } catch {
      return [];
    }
  })();

  const parsedExperience: ExperienceItem[] = (() => {
    try {
      return JSON.parse(data.settings.experienceJson || "[]") as ExperienceItem[];
    } catch {
      return [];
    }
  })();

  const updateCourses = (next: CourseItem[]) => {
    setData({
      ...data,
      settings: { ...data.settings, coursesJson: JSON.stringify(next) },
    });
  };

  const updateSkills = (next: SkillGroup[]) => {
    setData({
      ...data,
      settings: { ...data.settings, skillsJson: JSON.stringify(next) },
    });
  };

  const updateExperience = (next: ExperienceItem[]) => {
    setData({
      ...data,
      settings: { ...data.settings, experienceJson: JSON.stringify(next) },
    });
  };

  const unreadNotifications = data.notifications.filter((n) => !n.isRead).length;
  const unreadMessages = data.messages.filter((m) => !m.isRead).length;

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    {
      id: "overview",
      label: `Alerts (${unreadNotifications})`,
      icon: <Bell className="h-4 w-4" />,
    },
    {
      id: "users",
      label: `Users (${data.users.length})`,
      icon: <Users className="h-4 w-4" />,
    },
    {
      id: "messages",
      label: `Messages (${unreadMessages})`,
      icon: <Mail className="h-4 w-4" />,
    },
    {
      id: "projects",
      label: `Projects (${data.projects.length})`,
      icon: <FolderKanban className="h-4 w-4" />,
    },
    {
      id: "blog",
      label: `Pictures, Videos and Blog (${data.blogPosts.length})`,
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: "profile",
      label: "About and CV",
      icon: <Activity className="h-4 w-4" />,
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top admin header */}
      <div className="animate-section rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={data.settings.profileImageUrl}
              alt={data.settings.fullName}
              className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#F97316]">
                Admin Control Center
              </p>
              <h1 className="text-2xl font-extrabold text-[#15803D]">
                {data.settings.fullName}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdminLogout}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#15803D] hover:text-[#15803D]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out Admin
          </button>
        </div>

        {/* Navigation tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200 pt-4">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#15803D] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#15803D]"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </div>

        {statusMessage && (
          <div className="mt-4 rounded-md border border-green-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#15803D]">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Overview: Notifications + Activity Supervision */}
      {tab === "overview" && (
        <div className="animate-section mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#15803D]">
                Notifications and Gmail Status
              </h2>
              <button
                type="button"
                onClick={markNotificationsRead}
                className="rounded-md bg-[#F97316] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
              >
                Mark All Read
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {data.notifications.length === 0 ? (
                <p className="text-sm text-slate-500">No notifications yet.</p>
              ) : (
                data.notifications.map((note) => (
                  <div
                    key={note.id}
                    className={`rounded-xl border p-3.5 text-sm ${
                      note.isRead
                        ? "border-slate-200 bg-white"
                        : "border-[#F97316] bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {note.title}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-[#15803D]">
                        Email: {note.emailStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{note.summary}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-[#15803D]">
              Live User Activity Log
            </h2>
            <div className="mt-4 max-h-[480px] space-y-2.5 overflow-y-auto pr-1">
              {data.activities.length === 0 ? (
                <p className="text-sm text-slate-500">No user activity recorded yet.</p>
              ) : (
                data.activities.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        {item.actorName}
                      </span>
                      <span className="font-semibold text-[#F97316]">
                        {item.action}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">{item.details}</p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Registered Users Supervision */}
      {tab === "users" && (
        <div className="animate-section mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-[#15803D]">
            Registered Client Accounts
          </h2>
          {data.users.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No clients have signed up yet.
            </p>
          ) : (
            <table className="mt-4 w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Phone</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Activity</th>
                  <th className="py-2.5">Joined</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((user) => (
                  <tr key={user.id} className="border-b border-slate-100">
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {user.name}
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{user.phone}</td>
                    <td className="py-3 pr-4 text-slate-700">{user.email}</td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {user._count.messages} messages, {user._count.comments} comments
                    </td>
                    <td className="py-3 text-xs text-slate-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Messages Inbox and Replies */}
      {tab === "messages" && (
        <div className="animate-section mt-8 space-y-4">
          {data.messages.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              No client messages received yet.
            </div>
          ) : (
            data.messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#15803D]">
                      {msg.subject}
                    </h3>
                    <p className="text-xs text-slate-600">
                      From {msg.user.name} ({msg.user.email}, {msg.user.phone})
                    </p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-800">
                  {msg.body}
                </p>

                {msg.adminReply && (
                  <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                    <span className="font-bold text-[#15803D]">Your Reply: </span>
                    {msg.adminReply}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={replyDrafts[msg.id] || ""}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({
                        ...prev,
                        [msg.id]: e.target.value,
                      }))
                    }
                    placeholder="Write reply to client portal..."
                    className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#15803D] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => submitReply(msg.id)}
                    className="rounded-md bg-[#F97316] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
                  >
                    Send Reply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Projects Manager */}
      {tab === "projects" && (
        <div className="animate-section mt-8 grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleSaveProject}
            className="rounded-2xl border border-slate-200 bg-white p-6"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#15803D]">
              <Plus className="h-5 w-5 text-[#F97316]" />
              {projectForm.id > 0 ? "Edit Project" : "Add New Project"}
            </h2>

            <div className="mt-4 space-y-3">
              <input
                type="text"
                required
                placeholder="Project Title (e.g. Hostel Booking)"
                value={projectForm.title}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    title: e.target.value,
                    slug:
                      projectForm.id > 0
                        ? projectForm.slug
                        : e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                  })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="URL Slug"
                value={projectForm.slug}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, slug: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Category (e.g. Web Application)"
                value={projectForm.category}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, category: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="Concise summary"
                value={projectForm.summary}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, summary: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Tech Stack (e.g. Next.js, SQL)"
                value={projectForm.techStack}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, techStack: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Project Screenshot URL or Upload Image
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    required
                    value={projectForm.imageUrl}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, imageUrl: e.target.value })
                    }
                    className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#15803D] px-3 py-2 text-xs font-semibold text-white">
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadMediaFile(file);
                        if (url) setProjectForm({ ...projectForm, imageUrl: url });
                      }}
                    />
                  </label>
                </div>
              </div>

              <input
                type="url"
                placeholder="Live Deployed URL (https://...)"
                value={projectForm.liveUrl}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, liveUrl: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder="GitHub Repository URL"
                value={projectForm.repoUrl}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, repoUrl: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Attach File (PDF, Docs, ZIP, etc.) or URL
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    placeholder="/uploads/spec.pdf or external file URL"
                    value={projectForm.fileUrl}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, fileUrl: e.target.value })
                    }
                    className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-slate-900">
                    <Upload className="h-3.5 w-3.5" />
                    File
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadMediaFile(file);
                        if (url) setProjectForm({ ...projectForm, fileUrl: url });
                      }}
                    />
                  </label>
                </div>
              </div>

              <AudioRecorderUpload
                value={projectForm.audioUrl}
                onChange={(url) => setProjectForm({ ...projectForm, audioUrl: url })}
                onError={(msg) => setErrorMessage(msg)}
              />

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
              >
                <Save className="h-4 w-4" />
                Save Project
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {data.projects.map((proj) => (
              <div
                key={proj.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={proj.imageUrl}
                    alt={proj.title}
                    className="h-14 w-20 rounded-md border border-slate-200 object-cover"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {proj.liveUrl || "Live URL pending deployment"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setProjectForm(proj)}
                    className="rounded-md border border-[#15803D] px-3 py-1.5 text-xs font-semibold text-[#15803D]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${proj.title}`}
                    onClick={() => handleDeleteProject(proj.id)}
                    className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Blog and Live Vlog Manager */}
      {tab === "blog" && (
        <div className="animate-section mt-8 grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleSaveBlog}
            className="rounded-2xl border border-slate-200 bg-white p-6"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#15803D]">
              <Plus className="h-5 w-5 text-[#F97316]" />
              {blogForm.id > 0 ? "Edit Blog or Vlog Post" : "Create Blog or Vlog Post"}
            </h2>

            <div className="mt-4 space-y-3">
              <input
                type="text"
                required
                placeholder="Post Title"
                value={blogForm.title}
                onChange={(e) =>
                  setBlogForm({
                    ...blogForm,
                    title: e.target.value,
                    slug:
                      blogForm.id > 0
                        ? blogForm.slug
                        : e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                  })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="URL Slug"
                value={blogForm.slug}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, slug: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={blogForm.mediaType}
                onChange={(e) =>
                  setBlogForm({
                    ...blogForm,
                    mediaType: e.target.value as "image" | "video" | "audio" | "both",
                  })
                }
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="image">Picture Article</option>
                <option value="video">Live Video Vlog</option>
                <option value="audio">Audio Recording</option>
                <option value="both">Picture, Video, and Recording</option>
              </select>
              <input
                type="text"
                required
                placeholder="Short summary"
                value={blogForm.summary}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, summary: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={4}
                required
                placeholder="Article or vlog notes"
                value={blogForm.content}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, content: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Image Upload or URL
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={blogForm.imageUrl}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, imageUrl: e.target.value })
                    }
                    className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#15803D] px-3 py-2 text-xs font-semibold text-white">
                    <Upload className="h-3.5 w-3.5" />
                    Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadMediaFile(file);
                        if (url) setBlogForm({ ...blogForm, imageUrl: url });
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Live Video Upload (MP4/WebM) or URL
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    placeholder="/uploads/demo.mp4 or external video URL"
                    value={blogForm.videoUrl}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, videoUrl: e.target.value })
                    }
                    className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#F97316] px-3 py-2 text-xs font-semibold text-white">
                    <Upload className="h-3.5 w-3.5" />
                    Video
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/ogg,video/quicktime"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadMediaFile(file);
                        if (url)
                          setBlogForm({
                            ...blogForm,
                            videoUrl: url,
                            mediaType: "both",
                          });
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Attached File (PDF, Docs, ZIP, etc.) or URL
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    placeholder="/uploads/notes.pdf or external file URL"
                    value={blogForm.fileUrl}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, fileUrl: e.target.value })
                    }
                    className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-slate-900">
                    <Upload className="h-3.5 w-3.5" />
                    File
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadMediaFile(file);
                        if (url) setBlogForm({ ...blogForm, fileUrl: url });
                      }}
                    />
                  </label>
                </div>
              </div>

              <AudioRecorderUpload
                value={blogForm.audioUrl}
                onChange={(url) => setBlogForm({ ...blogForm, audioUrl: url })}
                onError={(msg) => setErrorMessage(msg)}
              />

              {uploadingMedia && (
                <p className="text-xs font-semibold text-[#F97316]">
                  Uploading media file... Please wait.
                </p>
              )}

              {(blogForm.imageUrl || blogForm.videoUrl) && (
                <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Media Preview
                  </p>
                  {blogForm.imageUrl && (
                    <img
                      src={blogForm.imageUrl}
                      alt="Uploaded preview"
                      className="max-h-40 w-full rounded-md object-cover"
                    />
                  )}
                  {blogForm.videoUrl && (
                    <video
                      controls
                      preload="metadata"
                      className="aspect-video w-full rounded-md bg-black"
                    >
                      <source src={blogForm.videoUrl} />
                    </video>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={uploadingMedia}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#166534] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                Save Blog Post
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {data.blogPosts.map((post) => (
              <div
                key={post.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase text-[#F97316]">
                    {post.videoUrl ? "Video and Image" : "Article"}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-500">{post.summary}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setBlogForm({
                        id: post.id,
                        title: post.title,
                        slug: post.slug,
                        summary: post.summary,
                        content: post.content,
                        mediaType:
                          post.mediaType === "video" ||
                          post.mediaType === "audio" ||
                          post.mediaType === "both"
                            ? post.mediaType
                            : "image",
                        imageUrl: post.imageUrl,
                        videoUrl: post.videoUrl,
                        audioUrl: post.audioUrl,
                        fileUrl: post.fileUrl,
                        published: post.published,
                      })
                    }
                    className="rounded-md border border-[#15803D] px-3 py-1.5 text-xs font-semibold text-[#15803D]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${post.title}`}
                    onClick={() => handleDeleteBlog(post.id)}
                    className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* About, CV, and Coursework Editor */}
      {tab === "profile" && (
        <form
          onSubmit={saveSettings}
          className="animate-section mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#15803D]">
              Edit Portfolio Bio, CV, and USTED Courses
            </h2>
            <div className="flex flex-wrap gap-2">
              <a
                href="/about"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#F97316] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
              >
                <Printer className="h-4 w-4" />
                Open Admin Print CV View
              </a>
              {data.settings.cvFileUrl && (
                <a
                  href={data.settings.cvFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900"
                >
                  <FileDown className="h-4 w-4" />
                  Download CV File
                </a>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <label className="block text-xs font-semibold text-slate-700">
              Admin-Only CV Document File (PDF or Word) or URL
            </label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="/uploads/appiah-cv.pdf"
                value={data.settings.cvFileUrl}
                onChange={(e) =>
                  setData({
                    ...data,
                    settings: { ...data.settings, cvFileUrl: e.target.value },
                  })
                }
                className="min-w-[220px] flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#15803D] px-3.5 py-2 text-xs font-semibold text-white">
                <Upload className="h-4 w-4" />
                Upload CV File
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadMediaFile(file);
                    if (url) {
                      setData({
                        ...data,
                        settings: { ...data.settings, cvFileUrl: url },
                      });
                    }
                  }}
                />
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                value={data.settings.fullName}
                onChange={(e) =>
                  setData({
                    ...data,
                    settings: { ...data.settings, fullName: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Primary Headline
              </label>
              <input
                type="text"
                value={data.settings.headline}
                onChange={(e) =>
                  setData({
                    ...data,
                    settings: { ...data.settings, headline: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                University
              </label>
              <input
                type="text"
                value={data.settings.university}
                onChange={(e) =>
                  setData({
                    ...data,
                    settings: { ...data.settings, university: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Academic Level and Program
              </label>
              <input
                type="text"
                value={data.settings.academicLevel}
                onChange={(e) =>
                  setData({
                    ...data,
                    settings: { ...data.settings, academicLevel: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              About Bio
            </label>
            <textarea
              rows={3}
              value={data.settings.aboutBio}
              onChange={(e) =>
                setData({
                  ...data,
                  settings: { ...data.settings, aboutBio: e.target.value },
                })
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              CV Summary
            </label>
            <textarea
              rows={2}
              value={data.settings.cvSummary}
              onChange={(e) =>
                setData({
                  ...data,
                  settings: { ...data.settings, cvSummary: e.target.value },
                })
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {/* Structured Courses Editor */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                USTED Courses (Shown on About and Admin CV)
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateCourses([
                    ...parsedCourses,
                    { code: "", title: "", level: "Level 300" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-md bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Course
              </button>
            </div>

            {parsedCourses.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No courses added yet. Click Add Course to add your studied courses.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {parsedCourses.map((course, idx) => (
                  <div
                    key={idx}
                    className="grid gap-2 sm:grid-cols-[120px_1fr_130px_40px]"
                  >
                    <input
                      type="text"
                      placeholder="Code (ITE 301)"
                      value={course.code}
                      onChange={(e) => {
                        const next = [...parsedCourses];
                        next[idx] = { ...next[idx], code: e.target.value };
                        updateCourses(next);
                      }}
                      className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Course Title"
                      value={course.title}
                      onChange={(e) => {
                        const next = [...parsedCourses];
                        next[idx] = { ...next[idx], title: e.target.value };
                        updateCourses(next);
                      }}
                      className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Level (Level 300)"
                      value={course.level}
                      onChange={(e) => {
                        const next = [...parsedCourses];
                        next[idx] = { ...next[idx], level: e.target.value };
                        updateCourses(next);
                      }}
                      className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      aria-label="Remove course"
                      onClick={() =>
                        updateCourses(parsedCourses.filter((_, i) => i !== idx))
                      }
                      className="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Structured Skills Editor */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Technical Skills
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateSkills([...parsedSkills, { group: "", items: [] }])
                }
                className="inline-flex items-center gap-1 rounded-md bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Skill Group
              </button>
            </div>

            {parsedSkills.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No skill groups added yet.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {parsedSkills.map((grp, idx) => (
                  <div
                    key={idx}
                    className="grid gap-2 sm:grid-cols-[200px_1fr_40px]"
                  >
                    <input
                      type="text"
                      placeholder="Category (e.g. Web Design)"
                      value={grp.group}
                      onChange={(e) => {
                        const next = [...parsedSkills];
                        next[idx] = { ...next[idx], group: e.target.value };
                        updateSkills(next);
                      }}
                      className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Comma separated skills (e.g. Next.js, SQL, HTML)"
                      value={grp.items.join(", ")}
                      onChange={(e) => {
                        const next = [...parsedSkills];
                        next[idx] = {
                          ...next[idx],
                          items: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        updateSkills(next);
                      }}
                      className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      aria-label="Remove skill group"
                      onClick={() =>
                        updateSkills(parsedSkills.filter((_, i) => i !== idx))
                      }
                      className="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Structured Experience Editor */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Experience and Leadership
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateExperience([
                    ...parsedExperience,
                    { role: "", organization: "", period: "", summary: "" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-md bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Experience
              </button>
            </div>

            {parsedExperience.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No experience entries added yet.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {parsedExperience.map((exp, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 rounded-lg border border-slate-200 p-3"
                  >
                    <div className="grid gap-2 sm:grid-cols-[1fr_1fr_120px_40px]">
                      <input
                        type="text"
                        placeholder="Role (e.g. IT Instructor)"
                        value={exp.role}
                        onChange={(e) => {
                          const next = [...parsedExperience];
                          next[idx] = { ...next[idx], role: e.target.value };
                          updateExperience(next);
                        }}
                        className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Organization (e.g. NEXTMOVE FASHION)"
                        value={exp.organization}
                        onChange={(e) => {
                          const next = [...parsedExperience];
                          next[idx] = {
                            ...next[idx],
                            organization: e.target.value,
                          };
                          updateExperience(next);
                        }}
                        className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Period (Current)"
                        value={exp.period}
                        onChange={(e) => {
                          const next = [...parsedExperience];
                          next[idx] = { ...next[idx], period: e.target.value };
                          updateExperience(next);
                        }}
                        className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        aria-label="Remove experience"
                        onClick={() =>
                          updateExperience(
                            parsedExperience.filter((_, i) => i !== idx)
                          )
                        }
                        className="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Brief role description"
                      value={exp.summary}
                      onChange={(e) => {
                        const next = [...parsedExperience];
                        next[idx] = { ...next[idx], summary: e.target.value };
                        updateExperience(next);
                      }}
                      className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#166534]"
          >
            <Save className="h-4 w-4" />
            Save Profile and CV Content
          </button>
        </form>
      )}

      {/* Admin Settings: Profile Picture, Contact, Email Type, and Credentials */}
      {tab === "settings" && (
        <form
          onSubmit={saveSettings}
          className="animate-section mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <h2 className="text-lg font-bold text-[#15803D]">
            System Settings, Profile Picture, and Email Type
          </h2>

          {/* Profile Picture Upload and Preview */}
          <div className="flex flex-wrap items-center gap-5 rounded-xl border border-slate-200 bg-white p-4">
            <img
              src={data.settings.profileImageUrl}
              alt="Admin profile preview"
              className="h-20 w-20 rounded-xl border border-slate-200 object-cover"
            />
            <div className="flex-1 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Profile Picture URL or Upload Photo
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={data.settings.profileImageUrl}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: {
                        ...data.settings,
                        profileImageUrl: e.target.value,
                      },
                    })
                  }
                  className="min-w-[220px] flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#F97316] px-4 py-2 text-xs font-semibold text-white hover:bg-[#EA580C]">
                  <Upload className="h-4 w-4" />
                  Upload Profile Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadMediaFile(file);
                      if (url) {
                        setData({
                          ...data,
                          settings: { ...data.settings, profileImageUrl: url },
                        });
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Contact and Social Accounts */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Public Contact Email
              </label>
              <input
                type="email"
                value={data.settings.email}
                onChange={(e) =>
                  setData({
                    ...data,
                    settings: { ...data.settings, email: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                type="tel"
                value={data.settings.phone}
                onChange={(e) =>
                  setData({
                    ...data,
                    settings: { ...data.settings, phone: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                GitHub URL
              </label>
              <input
                type="url"
                value={data.settings.githubUrl}
                onChange={(e) =>
                  setData({
                    ...data,
                    settings: { ...data.settings, githubUrl: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                LinkedIn URL
              </label>
              <input
                type="url"
                placeholder="https://www.linkedin.com/in/your-handle"
                value={data.settings.linkedinUrl}
                onChange={(e) =>
                  setData({
                    ...data,
                    settings: { ...data.settings, linkedinUrl: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                TikTok URL
              </label>
              <input
                type="url"
                placeholder="https://www.tiktok.com/@your-handle"
                value={data.settings.tiktokUrl}
                onChange={(e) =>
                  setData({
                    ...data,
                    settings: { ...data.settings, tiktokUrl: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Email Type and Notification Controls */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-sm font-bold text-[#15803D]">
              Email Type and Notification Settings
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email Delivery Type
                </label>
                <select
                  value={data.settings.emailNotificationMode}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: {
                        ...data.settings,
                        emailNotificationMode: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="gmail_smtp">
                    Gmail SMTP (Real Inbox Delivery)
                  </option>
                  <option value="log_only">
                    Local Log Preview (Testing Mode)
                  </option>
                  <option value="disabled">
                    In App Notifications Only
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Notification Target Gmail
                </label>
                <input
                  type="email"
                  value={data.settings.notificationTargetEmail}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: {
                        ...data.settings,
                        notificationTargetEmail: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Gmail App Password{" "}
                  {data.settings.hasSmtpPassword
                    ? "(Configured - leave blank to keep current)"
                    : "(Required for real Gmail inbox delivery)"}
                </label>
                <input
                  type="password"
                  value={newSmtpAppPassword}
                  onChange={(e) => setNewSmtpAppPassword(e.target.value)}
                  placeholder="Paste 16-character Google App Password"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="button"
                disabled={testingEmail}
                onClick={handleTestGmail}
                className="min-h-[40px] rounded-md bg-[#F97316] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#EA580C] disabled:opacity-60"
              >
                {testingEmail ? "Testing..." : "Send Test Email to Gmail"}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-5 text-xs font-semibold text-slate-700">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={data.settings.notifyOnSignup}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: {
                        ...data.settings,
                        notifyOnSignup: e.target.checked,
                      },
                    })
                  }
                />
                Email on User Sign Up
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={data.settings.notifyOnMessage}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: {
                        ...data.settings,
                        notifyOnMessage: e.target.checked,
                      },
                    })
                  }
                />
                Email on Client Message
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={data.settings.notifyOnComment}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: {
                        ...data.settings,
                        notifyOnComment: e.target.checked,
                      },
                    })
                  }
                />
                Email on Vlog Comment
              </label>
            </div>
          </div>

          {/* Admin Login Credentials */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-sm font-bold text-[#15803D]">
              Admin Login Credentials (Username / Email and Password)
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Update your admin login email or username and password anytime.
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Admin Login Email or Username
                </label>
                <input
                  type="text"
                  required
                  value={data.settings.adminUsername}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: {
                        ...data.settings,
                        adminUsername: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  New Admin Password (Leave blank to keep current)
                </label>
                <input
                  type="password"
                  minLength={4}
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#166534]"
          >
            <Save className="h-4 w-4" />
            Save All Settings
          </button>
        </form>
      )}
    </div>
  );
}
