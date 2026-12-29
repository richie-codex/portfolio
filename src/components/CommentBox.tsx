"use client";

// Client comment box allowing signed-in portal users to engage on blog and vlog posts
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageSquarePlus } from "lucide-react";

interface CommentBoxProps {
  postId: number;
  isSignedIn: boolean;
  userName?: string;
}

export function CommentBox({ postId, isSignedIn, userName }: CommentBoxProps) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error" | "success">("idle");
  const [feedback, setFeedback] = useState("");

  if (!isSignedIn) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
        <p className="font-semibold text-[#15803D]">Join the conversation</p>
        <p className="mt-1 text-slate-600">
          Sign in or create a free client account to leave comments on this vlog and blog post.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href="/login"
            className="rounded-md bg-[#15803D] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#166534]"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="rounded-md bg-[#F97316] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, body }),
      });
      const data = await response.json();

      if (!response.ok) {
        setStatus("error");
        setFeedback(data.error || "Unable to publish comment.");
        return;
      }

      setBody("");
      setStatus("success");
      setFeedback("Your comment has been published.");
      router.refresh();
    } catch {
      setStatus("error");
      setFeedback("Network error while posting comment.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-200 bg-white p-4"
    >
      <label
        htmlFor={`comment-${postId}`}
        className="block text-sm font-semibold text-[#15803D]"
      >
        Comment as {userName}
      </label>
      <textarea
        id={`comment-${postId}`}
        name="comment"
        rows={3}
        required
        minLength={2}
        maxLength={1200}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Share your thoughts or ask a question about this update..."
        className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#15803D] focus:outline-none"
      />

      {feedback && (
        <p
          className={`mt-2 text-xs font-medium ${
            status === "error" ? "text-red-600" : "text-[#15803D]"
          }`}
        >
          {feedback}
        </p>
      )}

      <div className="mt-3 flex justify-end">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center gap-2 rounded-md bg-[#F97316] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#EA580C] disabled:opacity-60"
        >
          <MessageSquarePlus className="h-4 w-4" />
          {status === "submitting" ? "Posting..." : "Post Comment"}
        </button>
      </div>
    </form>
  );
}
