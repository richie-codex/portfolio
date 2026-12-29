// Admin file upload endpoint saving photos, live videos, audio recordings, and document files under public/uploads
import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getAdminSession } from "@/lib/auth";

// Allowed photo MIME types
const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

// Allowed live-playable video MIME types
const VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
]);

// Allowed audio and voice recording MIME types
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

// Allowed document and archive MIME types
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

// Fallback extension whitelist for uploaded files and recordings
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
            "Unsupported format. Upload photos, videos, audio recordings (MP3, WAV, M4A, WebM), or documents (PDF, DOCX, XLSX, PPTX, TXT, ZIP).",
        },
        { status: 400 }
      );
    }

    // Limit uploads to 80 MB so media and document attachments stay fast
    if (file.size > 80 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File exceeds the 80 MB size limit." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const resolvedExt =
      ext || (isAudio ? ".webm" : isVideo ? ".mp4" : isImage ? ".png" : ".pdf");
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${resolvedExt}`;
    const targetPath = path.join(uploadDir, safeName);

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(targetPath, buffer);

    const mediaKind = isAudio
      ? "audio"
      : isVideo
      ? "video"
      : isImage
      ? "image"
      : "file";

    return NextResponse.json({
      url: `/uploads/${safeName}`,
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
