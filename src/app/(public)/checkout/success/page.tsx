"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  Printer,
  ArrowRight,
  Calendar,
  MapPin,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { BookingStatusBadge } from "@/components/bookings/BookingStatusBadge";
import { PaymentStatusBadge } from "@/components/bookings/PaymentStatusBadge";
import { TicketReceiptModal } from "@/components/bookings/TicketReceiptModal";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { ErrorState } from "@/components/ui/ErrorState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { BookingItem } from "@/types";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(sessionId));
  const [error, setError] = useState<string | null>(
    sessionId ? null : "Missing Stripe session_id in checkout return URL."
  );
  const [receiptOpen, setReceiptOpen] = useState(false);
  const hasVerifiedRef = useRef(false);

  const verifyPayment = async (sid: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.post<BookingItem>("/bookings/verify-payment", {
        sessionId: sid,
      });
      setBooking(res.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Payment verification failed. Please check your bookings page."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!sessionId || hasVerifiedRef.current) return;
    hasVerifiedRef.current = true;
    void Promise.resolve().then(() => verifyPayment(sessionId));
  }, [sessionId]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Loader2 className="size-7 animate-spin" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Verifying your payment with Stripe...
        </h1>
        <p className="text-sm text-muted-foreground">
          Confirming your transaction on the server and reserving your seats
          atomically. Please do not close this tab.
        </p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 space-y-6">
        <ErrorState
          title="Could not verify payment"
          message={error || "Booking confirmation could not be retrieved."}
          onRetry={sessionId ? () => verifyPayment(sessionId) : undefined}
        />
        <div className="text-center">
          <Button asChild>
            <Link href="/dashboard/attendee/bookings">Go to My Bookings</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Card className="border-border/80 shadow-sm overflow-hidden">
        <div className="bg-emerald-50 border-b border-emerald-200/80 px-6 py-6 text-center space-y-2">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-600 text-white">
            <CheckCircle2 className="size-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-emerald-950">
            Payment Verified &amp; Tickets Confirmed!
          </h1>
          <p className="text-sm text-emerald-800">
            Your seats have been reserved. The organizer will review and approve
            your ticket shortly.
          </p>
        </div>

        <CardContent className="p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Event
              </p>
              <h2 className="text-lg font-bold mt-0.5">
                {booking.event?.title || "Event Booking"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <BookingStatusBadge status={booking.status} />
              <PaymentStatusBadge status={booking.paymentStatus} />
            </div>
          </div>

          <div className="grid gap-2 text-sm text-muted-foreground">
            {booking.event?.eventDate && (
              <div className="flex items-center gap-2">
                <Calendar className="size-4 text-primary shrink-0" />
                <span>{formatDateTime(booking.event.eventDate)}</span>
              </div>
            )}
            {booking.event?.venue && (
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-primary shrink-0" />
                <span>
                  {booking.event.venue}, {booking.event.city}
                </span>
              </div>
            )}
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Booking ID</p>
              <p className="font-mono text-xs font-semibold mt-0.5">
                {booking.id}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Quantity</p>
              <p className="font-mono font-semibold mt-0.5">
                {booking.quantity} ticket(s)
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Paid</p>
              <p className="font-mono text-lg font-bold text-primary mt-0.5">
                {formatCurrency(booking.totalAmount)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Stripe Session</p>
              <p className="font-mono text-xs text-muted-foreground mt-0.5 truncate">
                {booking.stripeSessionId || "—"}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setReceiptOpen(true)}
            >
              <Printer className="mr-2 size-4" />
              Print / Download Receipt
            </Button>
            <Button className="flex-1" asChild>
              <Link href="/dashboard/attendee/bookings">
                View My Bookings
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <TicketReceiptModal
        booking={booking}
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
      />
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-16 space-y-4">
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <RoleGuard allowedRoles={["ATTENDEE"]}>
        <CheckoutSuccessContent />
      </RoleGuard>
    </Suspense>
  );
}
