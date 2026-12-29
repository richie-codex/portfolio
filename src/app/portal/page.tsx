// Protected Client Portal route requiring a valid signed-in user cookie
import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUserSession } from "@/lib/auth";
import { getPublicBlogPosts } from "@/lib/data";
import { ClientPortalWorkspace } from "@/components/ClientPortalWorkspace";

export const metadata: Metadata = {
  title: "Client Portal",
  robots: { index: false, follow: false },
};

// Dynamic loader wrapped in Suspense to satisfy Next.js 16 Cache Components
async function PortalContent() {
  const session = await getUserSession();
  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { id: true, name: true, email: true, phone: true },
  });

  if (!user) {
    redirect("/login");
  }

  const [messages, posts] = await Promise.all([
    prisma.message.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    getPublicBlogPosts(),
  ]);

  const serializedMessages = messages.map((m) => ({
    id: m.id,
    subject: m.subject,
    body: m.body,
    adminReply: m.adminReply,
    createdAt: m.createdAt.toISOString(),
  }));

  const serializedPosts = posts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    content: p.content,
    imageUrl: p.imageUrl,
    videoUrl: p.videoUrl,
    audioUrl: p.audioUrl,
    fileUrl: p.fileUrl,
    createdAt: p.createdAt.toISOString(),
    comments: p.comments.map((c) => ({
      id: c.id,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
      user: c.user,
    })),
  }));

  return (
    <ClientPortalWorkspace
      user={user}
      initialMessages={serializedMessages}
      posts={serializedPosts}
    />
  );
}

export default function PortalPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-slate-600">
          Loading Client Portal...
        </div>
      }
    >
      <PortalContent />
    </Suspense>
  );
}
