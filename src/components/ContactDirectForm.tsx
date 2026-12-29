"use client";

// Direct message form displayed on the Contact page for signed-in users
import { useState } from "react";
import Link from "next/link";
import { Send } from "lucide-react";

export function ContactDirectForm({ userName }: { userName: string }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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

      setSubject("");
      setBody("");
      setFeedback("Message sent. An alert has been delivered to Appiah Richmond Junior.");
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-slate-900">
          Send a Direct Message
        </h2>
        <span className="text-xs font-semibold text-[#15803D]">
          Signed in as {userName}
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-600">
        Your message is saved in your portal and sent directly to Gmail.
      </p>

      <div className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="contact-subject"
            className="block text-xs font-semibold uppercase text-slate-700"
          >
            Subject
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            minLength={2}
            maxLength={140}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Project inquiry, collaboration, or question"
            className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-[#15803D] focus:outline-none sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="contact-body"
            className="block text-xs font-semibold uppercase text-slate-700"
          >
            Message
          </label>
          <textarea
            id="contact-body"
            name="body"
            rows={4}
            required
            minLength={4}
            maxLength={3000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your message here..."
            className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-[#15803D] focus:outline-none sm:text-sm"
          />
        </div>

        {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        {feedback && (
          <p className="text-xs font-medium text-[#15803D]">{feedback}</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={sending}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#F97316] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#EA580C] disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {sending ? "Sending..." : "Send Message"}
          </button>

          <Link
            href="/portal"
            className="text-xs font-semibold text-[#15803D] underline hover:text-[#F97316]"
          >
            View Message History
          </Link>
        </div>
      </div>
    </form>
  );
}
