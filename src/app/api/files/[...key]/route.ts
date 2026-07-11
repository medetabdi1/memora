import { NextRequest, NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { requireDb } from "@/lib/db";
import { events, media } from "@/lib/db/schema";
import { getFile } from "@/lib/storage";

type RouteParams = { params: Promise<{ key: string[] }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { key: keyParts } = await params;
  const storageKey = keyParts.join("/");

  const db = requireDb();
  const [mediaItem] = await db
    .select()
    .from(media)
    .where(eq(media.storageKey, storageKey));

  if (!mediaItem || mediaItem.status === "hidden") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const file = await getFile(storageKey);
  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file), {
    headers: {
      "Content-Type": mediaItem.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": `inline; filename="${mediaItem.originalFilename}"`,
    },
  });
}
