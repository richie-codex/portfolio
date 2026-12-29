// Public Blog and Vlog page displaying photos, live-playing videos, downloadable files, and user comments
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FileDown, MessageSquare, PlayCircle } from "lucide-react";
import { getPublicBlogPosts } from "@/lib/data";
import { getUserSession } from "@/lib/auth";
import { CommentBox } from "@/components/CommentBox";

export const metadata: Metadata = {
  title: "Blog and Vlog",
  description:
    "Photos, live video updates, and files published by Appiah Richmond Junior.",
};

// Dynamic wrapper reading session state behind Suspense so the public page shell renders fast
async function BlogCommentSection({ postId }: { postId: number }) {
  const user = await getUserSession();
  return (
    <CommentBox
      postId={postId}
      isSignedIn={Boolean(user)}
      userName={user?.name}
    />
  );
}

export default async function BlogPage() {
  const posts = await getPublicBlogPosts();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-section mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Blog and Live Vlog
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Pictures, live video demonstrations, and shared files. Sign in to your client portal to comment and message.
          </p>
        </div>
        <Link
          href="/portal"
          className="inline-flex items-center gap-2 rounded-md bg-[#15803D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#166534]"
        >
          <PlayCircle className="h-4 w-4 text-[#F97316]" />
          Open Client Vlog Portal
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            No Blog or Vlog Posts Published Yet
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Articles, photos, videos, and files added by the administrator will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {posts.map((post) => (
            <article
              key={post.id}
              className="animate-section card-interactive overflow-hidden rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-semibold uppercase text-[#F97316]">
                  {post.videoUrl ? "Live Video and Image" : "Visual Article"}
                </span>
                <span>
                  {new Date(post.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>

              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                <Link
                  href={`/blog/${post.slug}`}
                  className="transition hover:text-[#15803D]"
                >
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm text-slate-600">{post.summary}</p>

              {/* Support photos, live-playing videos, and attached files inside each post */}
              <div className="mt-5 space-y-4">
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
                      Your browser does not support inline video playback.
                    </video>
                  </div>
                )}

                {post.imageUrl && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      loading="lazy"
                      className="max-h-96 w-full object-cover"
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

              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {post.content}
              </p>

              {/* Comments display and signed-in comment input */}
              <div className="mt-6 border-t border-slate-200 pt-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#15803D]">
                  <MessageSquare className="h-4 w-4 text-[#F97316]" />
                  Comments ({post.comments.length})
                </h3>

                {post.comments.length > 0 && (
                  <ul className="mt-3 space-y-3">
                    {post.comments.map((comment) => (
                      <li
                        key={comment.id}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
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
                  <Suspense fallback={<p className="text-xs text-slate-400">Loading comment form...</p>}>
                    <BlogCommentSection postId={post.id} />
                  </Suspense>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
