import { EventDashboard } from "@/components/dashboard/event-dashboard";

type PageProps = {
  params: Promise<{ eventId: string }>;
};

export default async function EventPage({ params }: PageProps) {
  const { eventId } = await params;
  return <EventDashboard eventId={eventId} />;
}
