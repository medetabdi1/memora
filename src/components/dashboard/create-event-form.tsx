"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const ACCENT_COLORS = [
  { name: "Gold", value: "#b45309" },
  { name: "Rose", value: "#be123c" },
  { name: "Sage", value: "#4d7c0f" },
  { name: "Navy", value: "#1e3a5f" },
  { name: "Plum", value: "#7e22ce" },
];

export function CreateEventForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [description, setDescription] = useState("");
  const [accentColor, setAccentColor] = useState("#b45309");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          eventDate: eventDate || null,
          description,
          accentColor,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create event");
      }

      const event = await res.json();
      router.push(`/dashboard/${event.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-stone-700">
          Event name *
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Sarah & John's Wedding"
          className="mt-1.5 w-full rounded-xl border border-stone-200 px-4 py-3 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700">
          Event date
        </label>
        <input
          type="date"
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-stone-200 px-4 py-3 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700">
          Message for guests
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Share your favorite moments from our special day!"
          className="mt-1.5 w-full rounded-xl border border-stone-200 px-4 py-3 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700">
          Theme color
        </label>
        <div className="mt-2 flex gap-3">
          {ACCENT_COLORS.map((color) => (
            <button
              key={color.value}
              type="button"
              title={color.name}
              onClick={() => setAccentColor(color.value)}
              className={`h-10 w-10 rounded-full ring-2 ring-offset-2 transition-all ${
                accentColor === color.value
                  ? "ring-stone-900 scale-110"
                  : "ring-transparent"
              }`}
              style={{ backgroundColor: color.value }}
            />
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? "Creating..." : "Create event & get QR code"}
      </Button>
    </form>
  );
}
