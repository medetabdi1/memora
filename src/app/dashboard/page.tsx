import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { eq, desc, count } from "drizzle-orm";
import { requireDb } from "@/lib/db";
import { events, media } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { Plus, Calendar, Image as ImageIcon } from "lucide-react";

export default async function DashboardPage() {
  const { userId } = await auth();
  const db = requireDb();

  const userEvents = await db
    .select({
      id: events.id,
      name: events.name,
      slug: events.slug,
      eventDate: events.eventDate,
      plan: events.plan,
      uploadLimit: events.uploadLimit,
      accentColor: events.accentColor,
      createdAt: events.createdAt,
    })
    .from(events)
    .where(eq(events.ownerId, userId!))
    .orderBy(desc(events.createdAt));

  const eventsWithCounts = await Promise.all(
    userEvents.map(async (event) => {
      const [{ total }] = await db
        .select({ total: count() })
        .from(media)
        .where(eq(media.eventId, event.id));
      return { ...event, uploadCount: total };
    })
  );

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-stone-900">
            Your events
          </h1>
          <p className="mt-1 text-stone-500">
            Manage weddings and celebrations
          </p>
        </div>
        <Link href="/dashboard/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New event
          </Button>
        </Link>
      </div>

      {eventsWithCounts.length === 0 ? (
        <div className="mt-16 rounded-2xl border-2 border-dashed border-stone-200 py-20 text-center">
          <Calendar className="mx-auto h-12 w-12 text-stone-300" />
          <h2 className="mt-4 text-lg font-medium text-stone-700">
            No events yet
          </h2>
          <p className="mt-2 text-stone-500">
            Create your first event and get a QR code in minutes
          </p>
          <Link href="/dashboard/new" className="mt-6 inline-block">
            <Button>Create your first event</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {eventsWithCounts.map((event) => (
            <Link
              key={event.id}
              href={`/dashboard/${event.id}`}
              className="group rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200 transition-all hover:shadow-md hover:ring-amber-200"
            >
              <div
                className="mb-4 h-1.5 w-12 rounded-full"
                style={{ backgroundColor: event.accentColor }}
              />
              <h2 className="font-serif text-xl font-semibold text-stone-900 group-hover:text-amber-800">
                {event.name}
              </h2>
              {event.eventDate && (
                <p className="mt-1 text-sm text-stone-500">
                  {formatDate(event.eventDate)}
                </p>
              )}
              <div className="mt-4 flex items-center gap-4 text-sm text-stone-500">
                <span className="flex items-center gap-1">
                  <ImageIcon className="h-4 w-4" />
                  {event.uploadCount} / {event.uploadLimit}
                </span>
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs capitalize">
                  {event.plan}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
