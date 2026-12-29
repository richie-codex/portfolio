// Public media delivery route serving database-stored photos, audio, videos, and files with CDN caching
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });

  if (!asset) {
    return new NextResponse("Not found", { status: 404 });
  }

  const safeName = asset.fileName.replace(/["\r\n]/g, "");
  return new NextResponse(Buffer.from(asset.data), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Length": String(asset.size),
      "Content-Disposition": `inline; filename="${safeName}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
