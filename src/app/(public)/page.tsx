import type { Metadata } from "next";
import { API_BASE_URL } from "@/lib/api";
import { HomeClient } from "@/components/home/HomeClient";
import type { ApiSuccessResponse, EventItem } from "@/types";

export const metadata: Metadata = {
  title: "EventHive — Live Event Ticketing & Management",
  description:
    "Discover conferences, concerts, workshops, and meetups. Book verified seats with Stripe Checkout and manage tickets in real time.",
};

async function fetchInitialFeaturedEvents(): Promise<EventItem[] | null> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/events?limit=6&sortBy=eventDate&sortOrder=asc`,
      {
        next: { revalidate: 30 },
        signal: AbortSignal.timeout(3500),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as ApiSuccessResponse<EventItem[]>;
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const initialEvents = await fetchInitialFeaturedEvents();
  return <HomeClient initialEvents={initialEvents} />;
}
