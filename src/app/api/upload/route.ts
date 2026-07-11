import { NextRequest, NextResponse } from "next/server";
import { eq, count, and } from "drizzle-orm";
import { requireDb } from "@/lib/db";
import { events, media } from "@/lib/db/schema";
import { uploadFile } from "@/lib/storage";

const MAX_PHOTO_SIZE = 25 * 1024 * 1024; // 25MB
const MAX_VIDEO_SIZE = 500 * 1024 * 1024; // 500MB

export async function POST(request: NextRequest) {
  const db = requireDb();

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const slug = formData.get("slug") as string;
  const guestName = (formData.get("guestName") as string)?.trim() || null;
  const message = (formData.get("message") as string)?.trim() || null;
  const file = formData.get("file") as File | null;

  if (!slug || !file) {
    return NextResponse.json(
      { error: "Event slug and file are required" },
      { status: 400 }
    );
  }

  const [event] = await db
    .select()
    .from(events)
    .where(and(eq(events.slug, slug), eq(events.isActive, true)));

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const [{ total }] = await db
    .select({ total: count() })
    .from(media)
    .where(eq(media.eventId, event.id));

  if (total >= event.uploadLimit) {
    return NextResponse.json(
      { error: "Upload limit reached for this event" },
      { status: 403 }
    );
  }

  const isVideo = file.type.startsWith("video/");
  const isPhoto = file.type.startsWith("image/");

  if (!isPhoto && !isVideo) {
    return NextResponse.json(
      { error: "Only photos and videos are allowed" },
      { status: 400 }
    );
  }

  if (isVideo && event.videoLimitGb === 0) {
    return NextResponse.json(
      { error: "Video uploads are not enabled for this event" },
      { status: 403 }
    );
  }

  const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_PHOTO_SIZE;
  if (file.size > maxSize) {
    return NextResponse.json(
      { error: `File too large. Max size: ${maxSize / 1024 / 1024}MB` },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const { key } = await uploadFile(
    event.id,
    buffer,
    file.name,
    file.type
  );

  let takenAt: Date | null = null;
  const takenAtStr = formData.get("takenAt") as string;
  if (takenAtStr) {
    const parsed = new Date(takenAtStr);
    if (!isNaN(parsed.getTime())) takenAt = parsed;
  }

  const [mediaItem] = await db
    .insert(media)
    .values({
      eventId: event.id,
      type: isVideo ? "video" : "photo",
      storageKey: key,
      originalFilename: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      guestName,
      message,
      takenAt,
    })
    .returning();

  return NextResponse.json(
    {
      id: mediaItem.id,
      url: `/api/files/${key}`,
      type: mediaItem.type,
    },
    { status: 201 }
  );
}
