"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ArrowRight,
  Compass,
  CreditCard,
  TicketCheck,
  Sparkles,
  CalendarPlus,
  Calendar,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_LABELS, EVENT_CATEGORIES } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/format";
import { EventCard } from "@/components/events/EventCard";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { EventItem } from "@/types";

interface HomeClientProps {
  initialEvents: EventItem[] | null;
}

export function HomeClient({ initialEvents }: HomeClientProps) {
  const router = useRouter();
  const [heroSearch, setHeroSearch] = useState("");
  const [events, setEvents] = useState<EventItem[]>(initialEvents ?? []);
  const [isLoading, setIsLoading] = useState(initialEvents === null);
  const [error, setError] = useState<string | null>(null);

  const loadFeatured = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<EventItem[]>("/events", {
        skipAuth: true,
        params: { limit: 6, sortBy: "eventDate", sortOrder: "asc" },
      });
      setEvents(res.data || []);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load upcoming events."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialEvents !== null) return;
    void Promise.resolve().then(() => loadFeatured());
  }, [initialEvents]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroSearch.trim();
    router.push(
      trimmed ? `/events?search=${encodeURIComponent(trimmed)}` : "/events"
    );
  };

  const spotlightEvent = events[0] ?? null;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/70 bg-zinc-950 text-zinc-50">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 25%, #e11d48 0%, transparent 45%), radial-gradient(circle at 85% 75%, #f97316 0%, transparent 40%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3.5 py-1 text-xs font-medium text-rose-300">
                <Sparkles className="size-3.5" />
                Live Seat Inventory &amp; Stripe-Verified Ticketing
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]">
                Book live events with zero guesswork.
              </h1>
              <p className="text-base text-zinc-300 sm:text-lg leading-relaxed max-w-xl">
                Discover conferences, concerts, workshops, and meetups near you.
                Pay securely online and receive instant server-verified ticket
                passes.
              </p>

              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col gap-2.5 sm:flex-row sm:max-w-lg pt-2"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                  <Input
                    aria-label="Search events by keyword or city"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search concerts, conferences, cities..."
                    className="h-11 bg-zinc-900/90 border-zinc-700 pl-10 text-white placeholder:text-zinc-400 focus-visible:ring-primary"
                  />
                </div>
                <Button type="submit" size="lg" className="h-11 px-6">
                  Find Events
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </form>

              {/* Category Quick Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-xs text-zinc-400 mr-1">Browse:</span>
                {EVENT_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.value}
                    href={`/events?category=${cat.value}`}
                    className="rounded-full border border-zinc-800 bg-zinc-900/70 px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-rose-500/60 hover:text-white"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Desktop Product Artifact: Verified Ticket Pass */}
            <div className="hidden lg:block lg:col-span-5">
              <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/90 p-6 shadow-xl">
                <div className="flex items-center justify-between gap-3 border-b border-dashed border-zinc-800 pb-4">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-rose-300">
                    {spotlightEvent
                      ? CATEGORY_LABELS[spotlightEvent.category]
                      : "Verified Ticket Pass"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/15 text-[11px]">
                      Approved
                    </Badge>
                    <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 hover:bg-sky-500/15 font-mono text-[11px]">
                      PAID
                    </Badge>
                  </div>
                </div>

                <div className="py-5 space-y-3">
                  <p className="text-lg font-bold leading-snug text-zinc-50 line-clamp-2">
                    {spotlightEvent
                      ? spotlightEvent.title
                      : "Full-Stack Next.js & Cloud Summit"}
                  </p>
                  <div className="space-y-1.5 text-xs text-zinc-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="size-3.5 text-rose-400 shrink-0" />
                      <span>
                        {spotlightEvent
                          ? formatDate(spotlightEvent.eventDate)
                          : "Upcoming Live Session"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="size-3.5 text-rose-400 shrink-0" />
                      <span className="truncate">
                        {spotlightEvent
                          ? `${spotlightEvent.venue}, ${spotlightEvent.city}`
                          : "Main Convention Hall"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 text-xs">
                  <div>
                    <p className="text-zinc-400">Seat Availability</p>
                    <p className="mt-1 flex items-center gap-1.5 font-mono font-semibold text-zinc-100 tabular-nums">
                      <Users className="size-3.5 text-rose-400" />
                      {spotlightEvent
                        ? `${spotlightEvent.availableSeats} / ${spotlightEvent.totalSeats}`
                        : "115 / 120"}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-400">Ticket Price</p>
                    <p className="mt-1 font-mono text-sm font-bold text-rose-300 tabular-nums">
                      {spotlightEvent
                        ? formatCurrency(spotlightEvent.price)
                        : "$75.00"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 pt-1 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <ShieldCheck className="size-3.5 shrink-0" />
                    Stripe Checkout Verified
                  </span>
                  {spotlightEvent ? (
                    <Link
                      href={`/events/${spotlightEvent.id}`}
                      className="font-semibold text-zinc-100 hover:text-rose-300 inline-flex items-center gap-1 transition-colors"
                    >
                      Book Seats
                      <ArrowRight className="size-3.5" />
                    </Link>
                  ) : (
                    <span className="font-mono text-[11px]">Atomic DB Lock</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
              Upcoming Lineup
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Featured Events
            </h2>
          </div>
          <Button variant="outline" asChild>
            <Link href="/events">
              Explore All Events
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadFeatured} />
        ) : events.length === 0 ? (
          <EmptyState
            title="No upcoming events published yet"
            description="Check back soon or sign up as an Organizer to publish the first event."
            actionLabel="Become an Organizer"
            actionHref="/register"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="border-y border-border/70 bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
              How EventHive Works
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              From discovery to entry in 3 steps
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-border/80 bg-card p-6 space-y-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Compass className="size-5" />
              </div>
              <h3 className="text-base font-bold">1. Discover &amp; Filter</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Filter live events by category, city, and price range with
                real-time seat availability straight from PostgreSQL.
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-card p-6 space-y-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CreditCard className="size-5" />
              </div>
              <h3 className="text-base font-bold">2. Pay Securely via Stripe</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Complete payment in Stripe Checkout Sandbox. Our server verifies
                every session and atomically reserves your seats.
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-card p-6 space-y-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <TicketCheck className="size-5" />
              </div>
              <h3 className="text-base font-bold">3. Track &amp; Print Pass</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Download printable ticket receipts, monitor organizer approval
                status, and manage your upcoming itinerary from your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Organizer CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border bg-card p-8 sm:p-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between shadow-xs">
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <CalendarPlus className="size-4" />
              For Event Organizers
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Hosting a conference, workshop, or concert?
            </h2>
            <p className="text-sm text-muted-foreground">
              Publish events in minutes, monitor real-time ticket sales and
              revenue charts, and approve attendee bookings from one clean
              dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button size="lg" asChild>
              <Link href="/register">Start Organizing</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
