"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Users, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/format";
import type { EventItem } from "@/types";

export function EventCard({ event }: { event: EventItem }) {
  const [imgSrc, setImgSrc] = useState(
    event.imageUrl || "/placeholder-event.svg"
  );
  const isSoldOut = event.availableSeats <= 0;
  const isLowSeats = event.availableSeats > 0 && event.availableSeats <= 10;

  return (
    <Link href={`/events/${event.id}`} className="group block h-full">
      <Card className="flex h-full flex-col overflow-hidden border-border/80 bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc}
            alt={event.title}
            loading="lazy"
            decoding="async"
            onError={() => setImgSrc("/placeholder-event.svg")}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            <Badge className="bg-background/95 text-foreground backdrop-blur-xs shadow-xs hover:bg-background">
              {CATEGORY_LABELS[event.category]}
            </Badge>
            {isSoldOut && (
              <Badge variant="destructive" className="shadow-xs">
                Sold Out
              </Badge>
            )}
            {isLowSeats && (
              <Badge className="bg-amber-500 text-white hover:bg-amber-500 shadow-xs">
                Only {event.availableSeats} left
              </Badge>
            )}
          </div>
          <div className="absolute bottom-3 right-3 rounded-lg bg-zinc-950/85 px-2.5 py-1 font-mono text-sm font-bold text-white backdrop-blur-xs">
            {formatCurrency(event.price)}
          </div>
        </div>

        <CardContent className="flex flex-1 flex-col p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
            <Calendar className="size-3.5 shrink-0" />
            <span>{formatDate(event.eventDate)}</span>
          </div>

          <h3 className="mt-1.5 line-clamp-2 text-base font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
            {event.title}
          </h3>

          <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">
              {event.venue}, {event.city}
            </span>
          </div>

          <div className="mt-auto flex items-center justify-between pt-4 border-t border-border/60 text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground font-mono">
              <Users className="size-3.5" />
              {event.availableSeats}/{event.totalSeats} seats
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-primary">
              View
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
