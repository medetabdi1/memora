import { NextRequest, NextResponse } from "next/server";
import { eq, and, count } from "drizzle-orm";
import { requireDb } from "@/lib/db";
import { events, media } from "@/lib/db/schema";

type RouteParams = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { slug } = await params;
  const db = requireDb();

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
    .where(
      and(eq(media.eventId, event.id), eq(media.status, "approved"))
    );

  const recentMedia = await db
    .select({
      id: media.id,
      type: media.type,
      storageKey: media.storageKey,
      guestName: media.guestName,
      createdAt: media.createdAt,
    })
    .from(media)
    .where(
      and(eq(media.eventId, event.id), eq(media.status, "approved"))
    )
    .orderBy(media.createdAt)
    .limit(12);

  return NextResponse.json({
    event: {
      id: event.id,
      name: event.name,
      slug: event.slug,
      eventDate: event.eventDate,
      description: event.description,
      accentColor: event.accentColor,
      uploadLimit: event.uploadLimit,
      uploadCount: total,
      videoEnabled: event.videoLimitGb > 0,
    },
    recentMedia: recentMedia.map((m) => ({
      ...m,
      url: `/api/files/${m.storageKey}`,
    })),
  });
}
