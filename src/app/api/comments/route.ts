// Blog and Vlog comment endpoint restricted to signed-in users
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getUserSession } from "@/lib/auth";
import { commentSchema } from "@/lib/validators";
import { dispatchAdminNotification } from "@/lib/mailer";

export async function POST(request: Request) {
  try {
    const session = await getUserSession();
    if (!session) {
      return NextResponse.json(
        { error: "Please sign in to leave a comment." },
        { status: 401 }
      );
    }

    const rawBody = await request.json();
    const parsed = commentSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid comment." },
        { status: 400 }
      );
    }

    const post = await prisma.blogPost.findUnique({
      where: { id: parsed.data.postId },
    });
    if (!post) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    // Create comment tied to both user and blog post
    const comment = await prisma.comment.create({
      data: {
        postId: post.id,
        userId: session.id,
        body: parsed.data.body,
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    // Record user engagement in the admin supervision activity log
    await prisma.activityLog.create({
      data: {
        userId: session.id,
        actorName: session.name,
        action: "COMMENT_POSTED",
        details: `Commented on "${post.title}".`,
      },
    });

    // Notify admin of new comment activity
    await dispatchAdminNotification({
      type: "comment",
      title: `New Comment by ${session.name}`,
      summary: `Commented on "${post.title}": ${parsed.data.body.slice(0, 120)}`,
      emailSubject: `New Vlog Comment on ${post.title}`,
      emailText: [
        `User: ${session.name} (${session.email || ""})`,
        `Post: ${post.title}`,
        "",
        parsed.data.body,
      ].join("\n"),
    });

    // Revalidate cached blog post data immediately so the comment appears right away
    revalidateTag("blog-posts", { expire: 0 });
    revalidateTag(`blog-post-${post.slug}`, { expire: 0 });

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    console.error("[API /comments] Error:", error);
    return NextResponse.json(
      { error: "Unable to save comment right now." },
      { status: 500 }
    );
  }
}
