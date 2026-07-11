import { GuestEventPage } from "@/components/guest/guest-event-page";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function GuestPage({ params }: PageProps) {
  const { slug } = await params;
  return <GuestEventPage slug={slug} />;
}
