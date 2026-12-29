// Admin projects CRUD endpoint managing portfolio items, images, live links, and files
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { projectSchema } from "@/lib/validators";

// Create a new project entry
export async function POST(request: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Admin access required." }, { status: 401 });
    }

    const parsed = projectSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project fields." },
        { status: 400 }
      );
    }

    const created = await prisma.project.create({
      data: {
        title: parsed.data.title,
        slug: parsed.data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
        category: parsed.data.category,
        summary: parsed.data.summary,
        techStack: parsed.data.techStack,
        imageUrl: parsed.data.imageUrl || "/images/project-database.svg",
        liveUrl: parsed.data.liveUrl,
        repoUrl: parsed.data.repoUrl,
        fileUrl: parsed.data.fileUrl,
        audioUrl: parsed.data.audioUrl,
        featured: parsed.data.featured,
        sortOrder: parsed.data.sortOrder,
      },
    });

    await prisma.activityLog.create({
      data: {
        actorName: admin.name,
        action: "PROJECT_CREATED",
        details: `Added project "${created.title}".`,
      },
    });

    revalidateTag("projects", { expire: 0 });
    revalidatePath("/", "layout");
    return NextResponse.json({ project: created }, { status: 201 });
  } catch (error) {
    console.error("[API /admin/projects POST] Error:", error);
    return NextResponse.json({ error: "Unable to create project." }, { status: 500 });
  }
}

// Update an existing project entry
export async function PUT(request: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Admin access required." }, { status: 401 });
    }

    const parsed = projectSchema.safeParse(await request.json());
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { error: "Valid project ID and fields are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.project.update({
      where: { id: parsed.data.id },
      data: {
        title: parsed.data.title,
        slug: parsed.data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
        category: parsed.data.category,
        summary: parsed.data.summary,
        techStack: parsed.data.techStack,
        imageUrl: parsed.data.imageUrl || "/images/project-database.svg",
        liveUrl: parsed.data.liveUrl,
        repoUrl: parsed.data.repoUrl,
        fileUrl: parsed.data.fileUrl,
        audioUrl: parsed.data.audioUrl,
        featured: parsed.data.featured,
        sortOrder: parsed.data.sortOrder,
      },
    });

    await prisma.activityLog.create({
      data: {
        actorName: admin.name,
        action: "PROJECT_UPDATED",
        details: `Updated project "${updated.title}".`,
      },
    });

    revalidateTag("projects", { expire: 0 });
    revalidatePath("/", "layout");
    return NextResponse.json({ project: updated });
  } catch (error) {
    console.error("[API /admin/projects PUT] Error:", error);
    return NextResponse.json({ error: "Unable to update project." }, { status: 500 });
  }
}

// Delete a project entry by query ID
export async function DELETE(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Project ID is required." }, { status: 400 });
  }

  await prisma.project.delete({ where: { id } });
  revalidateTag("projects", { expire: 0 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
