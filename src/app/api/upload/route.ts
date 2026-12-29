// Admin upload endpoint storing photos, videos, audio recordings, and documents in PostgreSQL
import { NextResponse } from "next/server";
import path from "node:path";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
]);

const AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/wave",
  "audio/x-wav",
  "audio/ogg",
  "audio/webm",
  "audio/mp4",
  "audio/aac",
  "audio/m4a",
  "audio/x-m4a",
]);

const FILE_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "text/csv",
  "application/zip",
  "application/x-zip-compressed",
]);

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".svg",
  ".mp4",
  ".webm",
  ".ogg",
  ".mov",
  ".mp3",
  ".wav",
  ".m4a",
  ".aac",
  ".weba",
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".txt",
  ".csv",
  ".zip",
]);

export async function POST(request: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Admin access required." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file selected." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    const baseMime = file.type.split(";")[0].trim().toLowerCase();

    const isImage =
      IMAGE_TYPES.has(baseMime) ||
      [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"].includes(ext);
    const isAudio =
      AUDIO_TYPES.has(baseMime) ||
      [".mp3", ".wav", ".m4a", ".aac", ".weba"].includes(ext);
    const isVideo =
      !isAudio &&
      (VIDEO_TYPES.has(baseMime) || [".mp4", ".webm", ".ogg", ".mov"].includes(ext));
    const isDocument =
      FILE_TYPES.has(baseMime) || ALLOWED_EXTENSIONS.has(ext);

    if (!isImage && !isVideo && !isAudio && !isDocument) {
      return NextResponse.json(
        {
          error:
            "Unsupported format. Upload photos, videos, audio recordings, or documents (PDF, DOCX, XLSX, PPTX, TXT, ZIP).",
        },
        { status: 400 }
      );
    }

    // Keep direct uploads within Vercel Serverless request limits (paste external URL for larger videos)
    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        {
          error:
            "Direct upload limit is 4 MB on serverless hosting. Compress the file or paste an external video/file URL.",
        },
        { status: 400 }
      );
    }

    const resolvedMime =
      baseMime ||
      (isImage
        ? "image/png"
        : isAudio
        ? "audio/webm"
        : isVideo
        ? "video/mp4"
        : "application/octet-stream");

    const bytes = new Uint8Array(await file.arrayBuffer());

    const asset = await prisma.mediaAsset.create({
      data: {
        fileName: file.name,
        mimeType: resolvedMime,
        size: bytes.byteLength,
        data: bytes,
      },
    });

    const mediaKind = isAudio
      ? "audio"
      : isVideo
      ? "video"
      : isImage
      ? "image"
      : "file";

    return NextResponse.json({
      url: `/api/media/${asset.id}`,
      fileName: file.name,
      type: mediaKind,
    });
  } catch (error) {
    console.error("[API /upload] Error:", error);
    return NextResponse.json(
      { error: "Unable to upload file right now." },
      { status: 500 }
    );
  }
}
