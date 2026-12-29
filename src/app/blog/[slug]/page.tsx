// Individual Blog and Vlog post page with dedicated SEO metadata and live media playback
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileDown, MessageSquare } from "lucide-react";
import { getPublicBlogPostBySlug, getPublicBlogPosts } from "@/lib/data";
import { getUserSession } from "@/lib/auth";
import { CommentBox } from "@/components/CommentBox";

// Pre-generate static paths for published blog and vlog posts (or a placeholder when empty)
export async function generateStaticParams() {
  const posts = await getPublicBlogPosts();
  if (posts.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicBlogPostBySlug(slug);
  if (!post) {
    return { title: "Post Not Found" };
  }

  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      images: post.imageUrl ? [{ url: post.imageUrl }] : undefined,
    },
  };
}

async function PostCommentLoader({ postId }: { postId: number }) {
  const user = await getUserSession();
  return (
    <CommentBox
      postId={postId}
      isSignedIn={Boolean(user)}
      userName={user?.name}
    />
  );
}

// Inner dynamic post loader wrapped in Suspense for Next.js 16 Cache Components
async function BlogPostContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  if (slug === "__placeholder__") {
    notFound();
  }
  const post = await getPublicBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="animate-section mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <span className="text-xs font-semibold uppercase text-[#F97316]">
        {post.videoUrl ? "Video and Article" : "Article"}
      </span>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
        {post.title}
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Published{" "}
        {new Date(post.createdAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </p>

      <div className="mt-6 space-y-5">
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
              className="max-h-[460px] w-full object-cover"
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

      <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-slate-700">
        {post.content}
      </p>

      <div className="mt-8 border-t border-slate-200 pt-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-[#15803D]">
          <MessageSquare className="h-4 w-4 text-[#F97316]" />
          Comments ({post.comments.length})
        </h2>

        <ul className="mt-4 space-y-3">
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

        <div className="mt-5">
          <Suspense fallback={<p className="text-xs text-slate-400">Loading...</p>}>
            <PostCommentLoader postId={post.id} />
          </Suspense>
        </div>
      </div>
    </article>
  );
}

export default function BlogPostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] transition hover:text-[#F97316]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Blog and Vlog
      </Link>

      <Suspense
        fallback={
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading article...
          </div>
        }
      >
        <BlogPostContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}
