// Admin blog and vlog CRUD endpoint supporting photos, live videos, and file attachments
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { blogPostSchema } from "@/lib/validators";

// Create a new blog or vlog post
export async function POST(request: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Admin access required." }, { status: 401 });
    }

    const parsed = blogPostSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid post fields." },
        { status: 400 }
      );
    }

    const created = await prisma.blogPost.create({
      data: {
        title: parsed.data.title,
        slug: parsed.data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
        summary: parsed.data.summary,
        content: parsed.data.content,
        mediaType: parsed.data.mediaType,
        imageUrl: parsed.data.imageUrl,
        videoUrl: parsed.data.videoUrl,
        audioUrl: parsed.data.audioUrl,
        fileUrl: parsed.data.fileUrl,
        published: parsed.data.published,
      },
    });

    await prisma.activityLog.create({
      data: {
        actorName: admin.name,
        action: "BLOG_CREATED",
        details: `Published post "${created.title}".`,
      },
    });

    revalidateTag("blog-posts", { expire: 0 });
    revalidatePath("/", "layout");
    return NextResponse.json({ post: created }, { status: 201 });
  } catch (error) {
    console.error("[API /admin/blog POST] Error:", error);
    return NextResponse.json({ error: "Unable to create post." }, { status: 500 });
  }
}

// Update an existing blog or vlog post
export async function PUT(request: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Admin access required." }, { status: 401 });
    }

    const parsed = blogPostSchema.safeParse(await request.json());
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { error: "Valid post ID and fields are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.blogPost.update({
      where: { id: parsed.data.id },
      data: {
        title: parsed.data.title,
        slug: parsed.data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
        summary: parsed.data.summary,
        content: parsed.data.content,
        mediaType: parsed.data.mediaType,
        imageUrl: parsed.data.imageUrl,
        videoUrl: parsed.data.videoUrl,
        audioUrl: parsed.data.audioUrl,
        fileUrl: parsed.data.fileUrl,
        published: parsed.data.published,
      },
    });

    await prisma.activityLog.create({
      data: {
        actorName: admin.name,
        action: "BLOG_UPDATED",
        details: `Updated post "${updated.title}".`,
      },
    });

    revalidateTag("blog-posts", { expire: 0 });
    revalidateTag(`blog-post-${updated.slug}`, { expire: 0 });
    revalidatePath("/", "layout");
    return NextResponse.json({ post: updated });
  } catch (error) {
    console.error("[API /admin/blog PUT] Error:", error);
    return NextResponse.json({ error: "Unable to update post." }, { status: 500 });
  }
}

// Delete a blog or vlog post by query ID
export async function DELETE(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Post ID is required." }, { status: 400 });
  }

  await prisma.blogPost.delete({ where: { id } });
  revalidateTag("blog-posts", { expire: 0 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
