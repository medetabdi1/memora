import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { customAlphabet } from "nanoid";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const slugAlphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
const generateSlugPart = customAlphabet(slugAlphabet, 8);

export function generateEventSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);
  return `${base || "event"}-${generateSlugPart()}`;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatDate(date: Date | string | null): string {
  if (!date) return "TBD";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export function getGuestUrl(slug: string): string {
  return `${getAppUrl()}/e/${slug}`;
}

export function getTimelineChapter(hour: number): string {
  if (hour < 12) return "Morning";
  if (hour < 15) return "Ceremony";
  if (hour < 17) return "Cocktails";
  if (hour < 20) return "Reception";
  if (hour < 23) return "Dancing";
  return "Late Night";
}
