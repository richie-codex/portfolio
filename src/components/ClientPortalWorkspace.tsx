"use client";

// Signed-in Client Portal enabling live vlog playback, comments, and direct messaging anytime
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileDown, LogOut, MessageSquare, PlayCircle, Send } from "lucide-react";
import { CommentBox } from "@/components/CommentBox";

interface PortalMessage {
  id: number;
  subject: string;
  body: string;
  adminReply: string;
  createdAt: string;
}

interface PortalPost {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  imageUrl: string;
  videoUrl: string;
  audioUrl: string;
  fileUrl: string;
  createdAt: string;
  comments: Array<{
    id: number;
    body: string;
    createdAt: string;
    user: { id: number; name: string };
  }>;
}

interface ClientPortalWorkspaceProps {
  user: {
    id: number;
    name: string;
    email: string;
    phone: string;
  };
  initialMessages: PortalMessage[];
  posts: PortalPost[];
}

export function ClientPortalWorkspace({
  user,
  initialMessages,
  posts,
}: ClientPortalWorkspaceProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"vlog" | "messages">("vlog");
  const [messages, setMessages] = useState<PortalMessage[]>(initialMessages);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  async function handleSendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setFeedback("");
    setError("");

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, body }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to send message.");
        setSending(false);
        return;
      }

      setMessages((prev) => [
        {
          id: data.message.id,
          subject: data.message.subject,
          body: data.message.body,
          adminReply: data.message.adminReply || "",
          createdAt: data.message.createdAt,
        },
        ...prev,
      ]);
      setSubject("");
      setBody("");
      setFeedback("Your message was delivered and notified to Appiah Richmond Junior.");
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSending(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Personalized portal banner displaying the signed-in user's name */}
      <section className="animate-section rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F97316]">
              Client Portal
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-[#15803D] sm:text-3xl">
              Welcome, {user.name}
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              {user.email} | {user.phone}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#15803D] hover:text-[#15803D]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>

        {/* Portal section tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab("vlog")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition ${
              activeTab === "vlog"
                ? "bg-[#15803D] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:border-[#15803D]"
            }`}
          >
            <PlayCircle className="h-4 w-4" />
            Vlog and Comments ({posts.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("messages")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition ${
              activeTab === "messages"
                ? "bg-[#F97316] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:border-[#F97316]"
            }`}
          >
            <Send className="h-4 w-4" />
            Direct Messages ({messages.length})
          </button>
        </div>
      </section>

      {/* Vlog playback and comments tab */}
      {activeTab === "vlog" && (
        <section className="animate-section mt-8 space-y-8">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <h2 className="text-xl font-bold text-slate-900">{post.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{post.summary}</p>

              <div className="mt-4 space-y-4">
                {post.videoUrl && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      poster={post.imageUrl || undefined}
                      className="aspect-video w-full"
                    >
                      <source src={post.videoUrl} />
                      Your browser does not support video playback.
                    </video>
                  </div>
                )}

                {post.imageUrl && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      loading="lazy"
                      className="max-h-80 w-full object-cover"
                    />
                  </div>
                )}

                {post.audioUrl && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3">
                    <audio controls preload="metadata" className="w-full">
                      <source src={post.audioUrl} />
                      Your browser does not support audio playback.
                    </audio>
                  </div>
                )}

                {post.fileUrl && (
                  <div>
                    <a
                      href={post.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-[#F97316] hover:text-[#F97316]"
                    >
                      <FileDown className="h-4 w-4" />
                      Download Attached File
                    </a>
                  </div>
                )}
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {post.content}
              </p>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#15803D]">
                  <MessageSquare className="h-4 w-4 text-[#F97316]" />
                  Comments ({post.comments.length})
                </h3>

                {post.comments.length > 0 && (
                  <ul className="mt-3 space-y-2.5">
                    {post.comments.map((comment) => (
                      <li
                        key={comment.id}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">
                            {comment.user.name}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-700">{comment.body}</p>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-4">
                  <CommentBox
                    postId={post.id}
                    isSignedIn={true}
                    userName={user.name}
                  />
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Direct client-to-admin messaging tab */}
      {activeTab === "messages" && (
        <section className="animate-section mt-8 grid gap-6 md:grid-cols-2">
          <form
            onSubmit={handleSendMessage}
            className="rounded-2xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-lg font-bold text-[#15803D]">
              Send Message Anytime
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Messages go directly to Appiah Richmond Junior with instant notification.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="msg-subject"
                  className="block text-xs font-semibold uppercase text-slate-700"
                >
                  Subject
                </label>
                <input
                  id="msg-subject"
                  name="subject"
                  type="text"
                  required
                  minLength={2}
                  maxLength={140}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project inquiry, interview, or clothing order"
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="msg-body"
                  className="block text-xs font-semibold uppercase text-slate-700"
                >
                  Message
                </label>
                <textarea
                  id="msg-body"
                  name="body"
                  rows={5}
                  required
                  minLength={4}
                  maxLength={3000}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your message here..."
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-red-600">{error}</p>
              )}
              {feedback && (
                <p className="text-xs font-medium text-[#15803D]">{feedback}</p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#EA580C] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {sending ? "Sending..." : "Send Message"}
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-[#15803D]">
              Your Sent Messages
            </h2>
            {messages.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No messages sent yet. Use the form to start a conversation.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {msg.subject}
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {msg.body}
                    </p>
                    {msg.adminReply && (
                      <div className="mt-3 border-t border-slate-100 pt-2.5">
                        <p className="text-[11px] font-bold uppercase text-[#15803D]">
                          Reply from Appiah Richmond Junior
                        </p>
                        <p className="mt-1 text-xs text-slate-800">
                          {msg.adminReply}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
