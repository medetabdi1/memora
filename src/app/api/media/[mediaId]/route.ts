import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { eq, and } from "drizzle-orm";
import { requireDb } from "@/lib/db";
import { events, media } from "@/lib/db/schema";
import { deleteFile } from "@/lib/storage";

type RouteParams = { params: Promise<{ mediaId: string }> };

async function getOwnedMedia(mediaId: string, userId: string) {
  const db = requireDb();
  const result = await db
    .select({ media: media })
    .from(media)
    .innerJoin(events, eq(media.eventId, events.id))
    .where(and(eq(media.id, mediaId), eq(events.ownerId, userId)));

  return result[0]?.media ?? null;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { mediaId } = await params;
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const mediaItem = await getOwnedMedia(mediaId, userId);
  if (!mediaItem) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const db = requireDb();
  const [updated] = await db
    .update(media)
    .set({ status: body.status ?? mediaItem.status })
    .where(eq(media.id, mediaId))
    .returning();

  return NextResponse.json(updated);
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { mediaId } = await params;
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const mediaItem = await getOwnedMedia(mediaId, userId);
  if (!mediaItem) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const db = requireDb();
  await deleteFile(mediaItem.storageKey);
  await db.delete(media).where(eq(media.id, mediaId));

  return NextResponse.json({ success: true });
}
