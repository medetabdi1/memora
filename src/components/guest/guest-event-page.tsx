"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { UploadZone } from "@/components/guest/upload-zone";
import { formatDate } from "@/lib/utils";
import { Heart } from "lucide-react";

type EventData = {
  id: string;
  name: string;
  slug: string;
  eventDate: string | null;
  description: string | null;
  accentColor: string;
  uploadLimit: number;
  uploadCount: number;
  videoEnabled: boolean;
};

type RecentMedia = {
  id: string;
  url: string;
  type: string;
  guestName: string | null;
};

export function GuestEventPage({ slug }: { slug: string }) {
  const [event, setEvent] = useState<EventData | null>(null);
  const [recentMedia, setRecentMedia] = useState<RecentMedia[]>([]);
  const [guestName, setGuestName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvent = async () => {
    try {
      const res = await fetch(`/api/events/slug/${slug}`);
      if (!res.ok) throw new Error("Event not found");
      const data = await res.json();
      setEvent(data.event);
      setRecentMedia(data.recentMedia);
    } catch {
      setError("This event could not be found.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
    const savedName = localStorage.getItem(`memora-guest-name:${slug}`);
    if (savedName) setGuestName(savedName);
  }, [slug]);

  useEffect(() => {
    if (guestName) {
      localStorage.setItem(`memora-guest-name:${slug}`, guestName);
    }
  }, [guestName, slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-6 text-center">
        <Heart className="mb-4 h-12 w-12 text-stone-300" />
        <h1 className="text-xl font-semibold text-stone-900">
          Event not found
        </h1>
        <p className="mt-2 text-stone-500">{error}</p>
      </div>
    );
  }

  const remaining = event.uploadLimit - event.uploadCount;

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-amber-50/30">
      <header
        className="px-6 pb-8 pt-12 text-center text-white"
        style={{
          background: `linear-gradient(135deg, ${event.accentColor}, ${event.accentColor}cc)`,
        }}
      >
        <p className="text-sm font-medium uppercase tracking-widest opacity-80">
          Share your memories
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold md:text-4xl">
          {event.name}
        </h1>
        {event.eventDate && (
          <p className="mt-2 opacity-90">{formatDate(event.eventDate)}</p>
        )}
        {event.description && (
          <p className="mx-auto mt-4 max-w-md text-sm opacity-90">
            {event.description}
          </p>
        )}
      </header>

      <main className="mx-auto max-w-lg px-4 pb-12 -mt-6">
        <div className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-stone-200/80">
          <label className="mb-4 block">
            <span className="text-sm font-medium text-stone-700">
              Your name (optional)
            </span>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="So the couple knows who shared"
              className="mt-1.5 w-full rounded-xl border border-stone-200 px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </label>

          {remaining <= 0 ? (
            <div className="rounded-2xl bg-stone-100 px-4 py-8 text-center text-stone-600">
              Upload limit reached for this event. Thank you for celebrating!
            </div>
          ) : (
            <UploadZone
              slug={slug}
              guestName={guestName}
              accentColor={event.accentColor}
              onUploadComplete={fetchEvent}
            />
          )}

          <p className="mt-4 text-center text-xs text-stone-400">
            {event.uploadCount} photos shared · {remaining} spots left
          </p>
        </div>

        {recentMedia.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-4 text-center font-serif text-lg text-stone-800">
              Recent uploads
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {recentMedia.map((item) => (
                <div
                  key={item.id}
                  className="relative aspect-square overflow-hidden rounded-xl bg-stone-200"
                >
                  {item.type === "photo" ? (
                    <Image
                      src={item.url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="120px"
                      unoptimized
                    />
                  ) : (
                    <video
                      src={item.url}
                      className="h-full w-full object-cover"
                      muted
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <p className="mt-10 text-center text-xs text-stone-400">
          Powered by Memora · Every guest. Every memory. One QR code.
        </p>
      </main>
    </div>
  );
}
