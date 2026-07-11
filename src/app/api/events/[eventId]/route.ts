import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { eq, and, count, desc } from "drizzle-orm";
import { requireDb } from "@/lib/db";
import { events, media } from "@/lib/db/schema";
import { deleteFile } from "@/lib/storage";

type RouteParams = { params: Promise<{ eventId: string }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { eventId } = await params;
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = requireDb();
  const [event] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)));

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const mediaItems = await db
    .select()
    .from(media)
    .where(eq(media.eventId, eventId))
    .orderBy(desc(media.createdAt));

  const [{ total }] = await db
    .select({ total: count() })
    .from(media)
    .where(eq(media.eventId, eventId));

  return NextResponse.json({ event, media: mediaItems, uploadCount: total });
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { eventId } = await params;
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const db = requireDb();

  const [existing] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)));

  if (!existing) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const updates: Partial<typeof existing> = { updatedAt: new Date() };
  if (body.name) updates.name = body.name.trim();
  if (body.description !== undefined) updates.description = body.description;
  if (body.eventDate !== undefined)
    updates.eventDate = body.eventDate ? new Date(body.eventDate) : null;
  if (body.accentColor) updates.accentColor = body.accentColor;
  if (body.isActive !== undefined) updates.isActive = body.isActive;

  const [updated] = await db
    .update(events)
    .set(updates)
    .where(eq(events.id, eventId))
    .returning();

  return NextResponse.json(updated);
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { eventId } = await params;
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = requireDb();
  const [existing] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)));

  if (!existing) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const mediaItems = await db
    .select()
    .from(media)
    .where(eq(media.eventId, eventId));

  await Promise.all(mediaItems.map((m) => deleteFile(m.storageKey)));
  await db.delete(events).where(eq(events.id, eventId));

  return NextResponse.json({ success: true });
}
