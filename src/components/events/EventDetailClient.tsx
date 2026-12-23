"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  User as UserIcon,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatDateTime, getInitials } from "@/lib/format";
import { BookingWidget } from "@/components/events/BookingWidget";
import { ErrorState } from "@/components/ui/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { EventItem } from "@/types";

interface EventDetailClientProps {
  id: string;
  initialEvent: EventItem | null;
}

export function EventDetailClient({ id, initialEvent }: EventDetailClientProps) {
  const [event, setEvent] = useState<EventItem | null>(initialEvent);
  const [imgSrc, setImgSrc] = useState<string>(
    initialEvent?.imageUrl || "/placeholder-event.svg"
  );
  const [isLoading, setIsLoading] = useState(initialEvent === null);
  const [error, setError] = useState<string | null>(null);

  const loadEvent = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<EventItem>(`/events/${id}`, { skipAuth: true });
      setEvent(res.data);
      setImgSrc(res.data.imageUrl || "/placeholder-event.svg");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to load this event's details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (initialEvent !== null) return;
    void Promise.resolve().then(() => loadEvent());
  }, [initialEvent, loadEvent]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <Skeleton className="h-8 w-36" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-5">
            <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <ErrorState
          title="Event unavailable"
          message={error || "We could not find this event."}
          onRetry={loadEvent}
        />
        <div className="mt-6 text-center">
          <Button variant="outline" asChild>
            <Link href="/events">
              <ArrowLeft className="mr-2 size-4" />
              Back to Events
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="-ml-2 text-muted-foreground"
        >
          <Link href="/events">
            <ArrowLeft className="mr-1.5 size-4" />
            Back to all events
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 items-start">
        {/* Main Event Column (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border/70 bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imgSrc}
              alt={event.title}
              decoding="async"
              onError={() => setImgSrc("/placeholder-event.svg")}
              className="h-full w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex items-center gap-2">
              <Badge className="bg-background/95 text-foreground shadow-xs hover:bg-background">
                {CATEGORY_LABELS[event.category]}
              </Badge>
              {event.status === "CANCELLED" && (
                <Badge variant="destructive">Cancelled</Badge>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl leading-tight">
              {event.title}
            </h1>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Card className="border-border/70">
                <CardContent className="flex items-start gap-3 p-4">
                  <Calendar className="size-4 text-primary shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      Date &amp; Time
                    </p>
                    <p className="text-xs font-semibold mt-0.5">
                      {formatDateTime(event.eventDate)}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border/70">
                <CardContent className="flex items-start gap-3 p-4">
                  <MapPin className="size-4 text-primary shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      Venue
                    </p>
                    <p className="text-xs font-semibold mt-0.5 truncate">
                      {event.venue}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {event.city}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border/70">
                <CardContent className="flex items-start gap-3 p-4">
                  <Users className="size-4 text-primary shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      Capacity
                    </p>
                    <p className="font-mono text-xs font-semibold mt-0.5 tabular-nums">
                      {event.availableSeats} / {event.totalSeats} available
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="rounded-xl border border-border/80 bg-card p-6 space-y-3">
            <h2 className="text-lg font-bold">About This Event</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {event.description}
            </p>
          </div>

          {event.organizer && (
            <div className="rounded-xl border border-border/80 bg-card p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <Avatar className="size-11 border border-border">
                  <AvatarImage
                    src={event.organizer.avatarUrl || undefined}
                    alt={event.organizer.name}
                  />
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {getInitials(event.organizer.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <UserIcon className="size-3" /> Hosted by Organizer
                  </p>
                  <p className="font-semibold text-sm truncate">
                    {event.organizer.name}
                  </p>
                  {event.organizer.email && (
                    <p className="text-xs text-muted-foreground truncate">
                      {event.organizer.email}
                    </p>
                  )}
                </div>
              </div>
              <Badge
                variant="outline"
                className="shrink-0 gap-1 text-emerald-700 border-emerald-200 bg-emerald-50"
              >
                <CheckCircle2 className="size-3" />
                Verified Host
              </Badge>
            </div>
          )}
        </div>

        {/* Sticky Booking Widget (1/3) */}
        <div className="lg:col-span-1">
          <BookingWidget event={event} />
        </div>
      </div>
    </div>
  );
}
