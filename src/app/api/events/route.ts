import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { eq, desc } from "drizzle-orm";
import { requireDb } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { generateEventSlug } from "@/lib/utils";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = requireDb();
  const userEvents = await db
    .select()
    .from(events)
    .where(eq(events.ownerId, userId))
    .orderBy(desc(events.createdAt));

  return NextResponse.json(userEvents);
}

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { name, eventDate, description, accentColor } = body;

  if (!name || typeof name !== "string" || name.trim().length < 2) {
    return NextResponse.json(
      { error: "Event name is required (min 2 characters)" },
      { status: 400 }
    );
  }

  const db = requireDb();
  const slug = generateEventSlug(name.trim());

  const [event] = await db
    .insert(events)
    .values({
      name: name.trim(),
      slug,
      ownerId: userId,
      eventDate: eventDate ? new Date(eventDate) : null,
      description: description?.trim() || null,
      accentColor: accentColor || "#b45309",
    })
    .returning();

  return NextResponse.json(event, { status: 201 });
}
