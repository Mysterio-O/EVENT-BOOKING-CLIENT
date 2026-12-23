"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Printer,
  Pencil,
  XCircle,
  Trash2,
  Loader2,
  Calendar,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { BookingStatusBadge } from "@/components/bookings/BookingStatusBadge";
import { PaymentStatusBadge } from "@/components/bookings/PaymentStatusBadge";
import { EditBookingModal } from "@/components/bookings/EditBookingModal";
import { TicketReceiptModal } from "@/components/bookings/TicketReceiptModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonTable } from "@/components/ui/SkeletonCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type {
  BookingItem,
  CreateBookingResponseData,
  PaginationMeta,
} from "@/types";

const STATUS_TABS = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "APPROVED", label: "Approved" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function AttendeeBookingsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [payingId, setPayingId] = useState<string | null>(null);
  const [editingBooking, setEditingBooking] = useState<BookingItem | null>(null);
  const [receiptBooking, setReceiptBooking] = useState<BookingItem | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: "cancel" | "delete";
    booking: BookingItem;
  } | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const fetchBookings = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<BookingItem[]>("/bookings/my-bookings", {
        signal: controller.signal,
        params: {
          status: statusFilter === "ALL" ? undefined : statusFilter,
          page,
          limit: 8,
        },
      });
      if (!controller.signal.aborted) {
        setBookings(res.data || []);
        setMeta(res.meta || null);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load your bookings."
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [statusFilter, page]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchBookings());
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchBookings]);

  const handlePayNow = async (bookingId: string) => {
    setPayingId(bookingId);
    try {
      const res = await api.post<CreateBookingResponseData>(
        `/bookings/${bookingId}/checkout`
      );
      if (res.data.checkoutUrl) {
        toast.success("Redirecting to Stripe Checkout...");
        window.location.assign(res.data.checkoutUrl);
      } else {
        toast.error("Checkout URL unavailable.");
        setPayingId(null);
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not start Stripe Checkout."
      );
      setPayingId(null);
    }
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setIsActionLoading(true);
    try {
      if (confirmAction.type === "cancel") {
        await api.patch(`/bookings/${confirmAction.booking.id}/status`, {
          status: "CANCELLED",
        });
        toast.success("Booking cancelled successfully.");
      } else {
        await api.delete(`/bookings/${confirmAction.booking.id}`);
        toast.success("Booking record deleted.");
      }
      setConfirmAction(null);
      void fetchBookings();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Action failed. Please try again."
      );
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <RoleGuard allowedRoles={["ATTENDEE"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            My Bookings &amp; Payments
          </h1>
          <p className="text-sm text-muted-foreground">
            Resume pending Stripe payments, download printable ticket receipts,
            edit details, or manage cancellations.
          </p>
        </div>

        <Tabs
          value={statusFilter}
          onValueChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
        >
          <TabsList className="flex flex-wrap h-auto gap-1">
            {STATUS_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {isLoading ? (
          <SkeletonTable rows={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchBookings} />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No bookings found"
            description={
              statusFilter === "ALL"
                ? "You haven't booked any tickets yet."
                : `You have no ${statusFilter.toLowerCase()} bookings right now.`
            }
            actionLabel="Browse Events"
            actionHref="/events"
          />
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const canPay =
                booking.status === "PENDING" &&
                booking.paymentStatus === "UNPAID";
              const canReceipt =
                booking.status === "PAID" ||
                booking.status === "APPROVED" ||
                booking.status === "COMPLETED";
              const canEdit =
                booking.status !== "COMPLETED" &&
                booking.status !== "CANCELLED";
              const canCancel =
                booking.status === "PENDING" || booking.status === "PAID";
              const canDelete =
                booking.status === "PENDING" || booking.status === "CANCELLED";

              return (
                <Card key={booking.id} className="border-border/80 shadow-xs">
                  <CardContent className="p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/events/${booking.eventId}`}
                          className="text-base font-bold hover:text-primary transition-colors"
                        >
                          {booking.event?.title || "Event"}
                        </Link>
                        <BookingStatusBadge status={booking.status} />
                        <PaymentStatusBadge status={booking.paymentStatus} />
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {booking.event?.eventDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3.5 text-primary" />
                            {formatDateTime(booking.event.eventDate)}
                          </span>
                        )}
                        {booking.event?.venue && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5 text-primary" />
                            {booking.event.venue}, {booking.event.city}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <span className="font-mono font-semibold">
                          {booking.quantity} × {formatCurrency(booking.unitPrice)}{" "}
                          ={" "}
                          <span className="text-primary">
                            {formatCurrency(booking.totalAmount)}
                          </span>
                        </span>
                        {booking.attendeePhone && (
                          <span className="text-muted-foreground">
                            Phone: {booking.attendeePhone}
                          </span>
                        )}
                        {booking.notes && (
                          <span className="text-muted-foreground truncate max-w-md">
                            Note: {booking.notes}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {canPay && (
                        <Button
                          size="sm"
                          disabled={payingId === booking.id}
                          onClick={() => handlePayNow(booking.id)}
                        >
                          {payingId === booking.id ? (
                            <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                          ) : (
                            <CreditCard className="mr-1.5 size-3.5" />
                          )}
                          Pay Now
                        </Button>
                      )}
                      {canReceipt && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setReceiptBooking(booking)}
                        >
                          <Printer className="mr-1.5 size-3.5" />
                          Receipt
                        </Button>
                      )}
                      {canEdit && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingBooking(booking)}
                        >
                          <Pencil className="mr-1.5 size-3.5" />
                          Edit
                        </Button>
                      )}
                      {canCancel && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-amber-700 hover:text-amber-800 hover:bg-amber-50"
                          onClick={() =>
                            setConfirmAction({ type: "cancel", booking })
                          }
                        >
                          <XCircle className="mr-1.5 size-3.5" />
                          Cancel
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() =>
                            setConfirmAction({ type: "delete", booking })
                          }
                        >
                          <Trash2 className="mr-1.5 size-3.5" />
                          Delete
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            <Pagination meta={meta} onPageChange={setPage} />
          </div>
        )}

        <EditBookingModal
          key={editingBooking?.id || "none"}
          booking={editingBooking}
          open={Boolean(editingBooking)}
          onOpenChange={(open) => !open && setEditingBooking(null)}
          onUpdated={() => void fetchBookings()}
        />

        <TicketReceiptModal
          booking={receiptBooking}
          open={Boolean(receiptBooking)}
          onOpenChange={(open) => !open && setReceiptBooking(null)}
        />

        <ConfirmModal
          open={Boolean(confirmAction)}
          onOpenChange={(open) => !open && setConfirmAction(null)}
          title={
            confirmAction?.type === "cancel"
              ? "Cancel this booking?"
              : "Delete booking record?"
          }
          description={
            confirmAction?.type === "cancel"
              ? confirmAction.booking.paymentStatus === "PAID"
                ? "Cancelling a paid booking will restore your seats and trigger a Stripe Sandbox refund."
                : "This will mark your pending booking as cancelled."
              : "This permanently removes the booking record from your history."
          }
          confirmLabel={
            confirmAction?.type === "cancel" ? "Cancel Booking" : "Delete Record"
          }
          isLoading={isActionLoading}
          onConfirm={handleConfirm}
        />
      </div>
    </RoleGuard>
  );
}
