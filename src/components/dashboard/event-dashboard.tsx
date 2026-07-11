"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Copy,
  Download,
  ExternalLink,
  QrCode,
  Trash2,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBytes, formatDate, getGuestUrl, getTimelineChapter } from "@/lib/utils";

type MediaItem = {
  id: string;
  type: "photo" | "video";
  storageKey: string;
  originalFilename: string;
  guestName: string | null;
  takenAt: string | null;
  createdAt: string;
  sizeBytes: number;
  status: string;
};

type EventData = {
  id: string;
  name: string;
  slug: string;
  eventDate: string | null;
  accentColor: string;
  uploadLimit: number;
  plan: string;
};

export function EventDashboard({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventData | null>(null);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [uploadCount, setUploadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<"grid" | "timeline">("grid");

  const fetchEvent = useCallback(async () => {
    const res = await fetch(`/api/events/${eventId}`);
    if (res.ok) {
      const data = await res.json();
      setEvent(data.event);
      setMediaItems(data.media);
      setUploadCount(data.uploadCount);
    }
    setLoading(false);
  }, [eventId]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  const guestUrl = event ? getGuestUrl(event.slug) : "";

  const copyLink = async () => {
    await navigator.clipboard.writeText(guestUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deleteMedia = async (mediaId: string) => {
    if (!confirm("Delete this photo?")) return;
    await fetch(`/api/media/${mediaId}`, { method: "DELETE" });
    fetchEvent();
  };

  const groupedByChapter = mediaItems.reduce(
    (acc, item) => {
      const date = item.takenAt || item.createdAt;
      const hour = new Date(date).getHours();
      const chapter = getTimelineChapter(hour);
      if (!acc[chapter]) acc[chapter] = [];
      acc[chapter].push(item);
      return acc;
    },
    {} as Record<string, MediaItem[]>
  );

  const chapterOrder = [
    "Morning",
    "Ceremony",
    "Cocktails",
    "Reception",
    "Dancing",
    "Late Night",
  ];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-20">
        <p className="text-stone-500">Event not found</p>
        <Link href="/dashboard" className="mt-4 text-amber-700 hover:underline">
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link
            href="/dashboard"
            className="text-sm text-stone-500 hover:text-stone-700"
          >
            ← All events
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-stone-900">
            {event.name}
          </h1>
          {event.eventDate && (
            <p className="mt-1 text-stone-500">{formatDate(event.eventDate)}</p>
          )}
          <p className="mt-2 text-sm text-stone-500">
            {uploadCount} uploads · {event.uploadLimit - uploadCount} remaining ·{" "}
            {event.plan} plan
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={copyLink}>
            <Copy className="mr-2 h-4 w-4" />
            {copied ? "Copied!" : "Copy link"}
          </Button>
          <a href={guestUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline">
              <ExternalLink className="mr-2 h-4 w-4" />
              Preview guest page
            </Button>
          </a>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200">
          <div className="flex items-center gap-2 text-sm font-medium text-stone-700">
            <QrCode className="h-4 w-4" />
            Guest QR Code
          </div>
          <div className="mt-4 flex justify-center rounded-xl bg-stone-50 p-4">
            <Image
              src={`/api/qr/${event.slug}`}
              alt="QR Code"
              width={200}
              height={200}
              unoptimized
            />
          </div>
          <p className="mt-4 break-all text-center text-xs text-stone-500">
            {guestUrl}
          </p>
          <a
            href={`/api/qr/${event.slug}`}
            download={`${event.slug}-qr.png`}
            className="mt-4 block"
          >
            <Button variant="secondary" size="sm" className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Download QR
            </Button>
          </a>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-medium text-stone-900">Gallery</h2>
            <div className="flex rounded-full bg-stone-100 p-1 text-sm">
              <button
                onClick={() => setView("grid")}
                className={`rounded-full px-4 py-1.5 ${
                  view === "grid"
                    ? "bg-white shadow-sm text-stone-900"
                    : "text-stone-500"
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setView("timeline")}
                className={`rounded-full px-4 py-1.5 ${
                  view === "timeline"
                    ? "bg-white shadow-sm text-stone-900"
                    : "text-stone-500"
                }`}
              >
                Timeline
              </button>
            </div>
          </div>

          {mediaItems.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-stone-200 py-20 text-center">
              <QrCode className="mx-auto h-12 w-12 text-stone-300" />
              <p className="mt-4 font-medium text-stone-700">No photos yet</p>
              <p className="mt-1 text-sm text-stone-500">
                Share the QR code with your guests to start collecting memories
              </p>
            </div>
          ) : view === "grid" ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {mediaItems.map((item) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  onDelete={() => deleteMedia(item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {chapterOrder
                .filter((ch) => groupedByChapter[ch]?.length)
                .map((chapter) => (
                  <section key={chapter}>
                    <div className="mb-3 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-amber-600" />
                      <h3 className="font-medium text-stone-800">{chapter}</h3>
                      <span className="text-sm text-stone-400">
                        ({groupedByChapter[chapter].length})
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      {groupedByChapter[chapter].map((item) => (
                        <MediaCard
                          key={item.id}
                          item={item}
                          onDelete={() => deleteMedia(item.id)}
                        />
                      ))}
                    </div>
                  </section>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MediaCard({
  item,
  onDelete,
}: {
  item: MediaItem;
  onDelete: () => void;
}) {
  const url = `/api/files/${item.storageKey}`;

  return (
    <div className="group relative aspect-square overflow-hidden rounded-xl bg-stone-200">
      {item.type === "photo" ? (
        <Image src={url} alt="" fill className="object-cover" sizes="200px" unoptimized />
      ) : (
        <video src={url} className="h-full w-full object-cover" muted />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100">
        <div className="absolute bottom-0 left-0 right-0 p-3">
          {item.guestName && (
            <p className="truncate text-xs font-medium text-white">
              {item.guestName}
            </p>
          )}
          <p className="text-xs text-white/70">{formatBytes(item.sizeBytes)}</p>
        </div>
        <button
          onClick={onDelete}
          className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white hover:bg-red-600"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
