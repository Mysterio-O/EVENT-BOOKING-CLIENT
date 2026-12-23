"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  Info,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { formatCurrency, toNumber } from "@/lib/format";
import { createBookingSchema } from "@/validations/booking.schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import type { CreateBookingResponseData, EventItem } from "@/types";

interface BookingWidgetProps {
  event: EventItem;
}

export function BookingWidget({ event }: BookingWidgetProps) {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [quantity, setQuantity] = useState(1);
  const [attendeePhone, setAttendeePhone] = useState("");
  const [notes, setNotes] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [renderedAt] = useState(() => Date.now());

  const unitPrice = toNumber(event.price);
  const totalAmount = unitPrice * quantity;
  const maxOrderQty = Math.min(10, Math.max(0, event.availableSeats));
  const isPastEvent = new Date(event.eventDate).getTime() <= renderedAt;
  const isCancelled = event.status === "CANCELLED";
  const isSoldOut = event.availableSeats <= 0;
  const bookedPercent =
    event.totalSeats > 0
      ? Math.round(
          ((event.totalSeats - event.availableSeats) / event.totalSeats) * 100
        )
      : 0;

  const isBookingDisabled =
    isPastEvent || isCancelled || isSoldOut || isSubmitting;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/events/${event.id}`)}`);
      return;
    }

    if (user.role !== "ATTENDEE") {
      toast.info("Only Attendee accounts can book event tickets.");
      return;
    }

    const parsed = createBookingSchema.safeParse({
      quantity,
      attendeePhone: attendeePhone || undefined,
      notes: notes || undefined,
    });

    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "");
        if (key && !errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post<CreateBookingResponseData>("/bookings", {
        eventId: event.id,
        quantity: parsed.data.quantity,
        attendeePhone: parsed.data.attendeePhone || undefined,
        notes: parsed.data.notes || undefined,
      });

      if (res.data.checkoutUrl) {
        toast.success("Redirecting to Stripe Checkout...");
        window.location.assign(res.data.checkoutUrl);
      } else {
        toast.error("Stripe Checkout URL was not returned by the server.");
        setIsSubmitting(false);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        toast.error(err.message);
      } else {
        toast.error("Failed to create booking. Please try again.");
      }
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="sticky top-24 border-border/80 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Ticket Price
            </p>
            <CardTitle className="mt-1 font-mono text-3xl font-extrabold">
              {formatCurrency(unitPrice)}
            </CardTitle>
          </div>
          <span className="text-xs text-muted-foreground">per seat</span>
        </div>

        {/* Live Seat Availability Progress */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              {isSoldOut
                ? "Sold Out"
                : `${event.availableSeats} of ${event.totalSeats} seats left`}
            </span>
            <span className="font-mono text-muted-foreground">
              {bookedPercent}% filled
            </span>
          </div>
          <Progress value={bookedPercent} className="h-2" />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {isCancelled ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3.5 text-sm text-destructive">
            This event has been cancelled and is no longer accepting bookings.
          </div>
        ) : isPastEvent ? (
          <div className="rounded-lg border border-border bg-muted/60 p-3.5 text-sm text-muted-foreground">
            This event has already taken place. Ticket sales are closed.
          </div>
        ) : isSoldOut ? (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-800">
            All seats for this event are currently booked.
          </div>
        ) : !isLoading && user && user.role !== "ATTENDEE" ? (
          <div className="rounded-lg border border-sky-200 bg-sky-50 p-3.5 text-sm text-sky-900 flex gap-2.5">
            <Info className="size-4 shrink-0 mt-0.5 text-sky-600" />
            <div>
              <p className="font-semibold">Signed in as {user.role}</p>
              <p className="mt-0.5 text-xs text-sky-800">
                Ticket checkout is reserved for Attendee accounts. Sign in as an
                Attendee to test Stripe booking.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBook} className="space-y-4" noValidate>
            {/* Quantity Stepper */}
            <div className="space-y-1.5">
              <Label>Ticket Quantity (Max {maxOrderQty})</Label>
              <div className="flex items-center justify-between rounded-lg border border-input bg-background px-3 py-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-8"
                  aria-label="Decrease ticket quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="font-mono text-base font-bold">{quantity}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-8"
                  aria-label="Increase ticket quantity"
                  disabled={quantity >= maxOrderQty}
                  onClick={() => setQuantity((q) => Math.min(maxOrderQty, q + 1))}
                >
                  <Plus className="size-3.5" />
                </Button>
              </div>
              {fieldErrors.quantity && (
                <p className="text-xs text-destructive">
                  {fieldErrors.quantity}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="attendeePhone">
                Phone Number <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="attendeePhone"
                type="tel"
                placeholder="+1 (555) 234-5678"
                value={attendeePhone}
                onChange={(e) => setAttendeePhone(e.target.value)}
              />
              {fieldErrors.attendeePhone && (
                <p className="text-xs text-destructive">
                  {fieldErrors.attendeePhone}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">
                Attendee Notes <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="notes"
                rows={2}
                placeholder="Dietary needs, seating preference, or group note..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              {fieldErrors.notes && (
                <p className="text-xs text-destructive">{fieldErrors.notes}</p>
              )}
            </div>

            <Separator />

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {quantity} × {formatCurrency(unitPrice)}
              </span>
              <span className="font-mono text-lg font-bold text-foreground">
                {formatCurrency(totalAmount)}
              </span>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isBookingDisabled}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Creating Stripe Session...
                </>
              ) : !user ? (
                <>
                  <Lock className="mr-2 size-4" />
                  Sign In to Book Tickets
                </>
              ) : (
                <>
                  <CreditCard className="mr-2 size-4" />
                  Book &amp; Pay with Stripe
                </>
              )}
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
              <ShieldCheck className="size-3.5 text-emerald-600 shrink-0" />
              Stripe Sandbox Checkout · Atomic seat reservation
            </p>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
