import { CreateEventForm } from "@/components/dashboard/create-event-form";
import Link from "next/link";

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-lg">
      <Link
        href="/dashboard"
        className="text-sm text-stone-500 hover:text-stone-700"
      >
        ← Back to events
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-semibold text-stone-900">
        Create new event
      </h1>
      <p className="mt-2 text-stone-500">
        Set up your wedding or celebration and get a QR code instantly.
      </p>
      <div className="mt-8 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-stone-200">
        <CreateEventForm />
      </div>
    </div>
  );
}
