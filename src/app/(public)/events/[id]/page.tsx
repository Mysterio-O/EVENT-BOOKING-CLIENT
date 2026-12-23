import { cache } from "react";
import type { Metadata } from "next";
import { API_BASE_URL } from "@/lib/api";
import { EventDetailClient } from "@/components/events/EventDetailClient";
import type { ApiSuccessResponse, EventItem } from "@/types";

const getEventByIdServer = cache(async (id: string): Promise<EventItem | null> => {
  try {
    const res = await fetch(`${API_BASE_URL}/events/${encodeURIComponent(id)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiSuccessResponse<EventItem>;
    return json.success ? json.data : null;
  } catch {
    return null;
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const event = await getEventByIdServer(id);

  if (!event) {
    return {
      title: "Event Details",
      description: "View live seat availability and book verified event tickets on EventHive.",
    };
  }

  return {
    title: `${event.title} (${event.city})`,
    description: event.description.slice(0, 160),
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const initialEvent = await getEventByIdServer(id);
  return <EventDetailClient id={id} initialEvent={initialEvent} />;
}
