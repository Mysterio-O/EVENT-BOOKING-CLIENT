"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, CheckCheck, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { BookingStatusBadge } from "@/components/bookings/BookingStatusBadge";
import { PaymentStatusBadge } from "@/components/bookings/PaymentStatusBadge";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonTable } from "@/components/ui/SkeletonCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BookingItem, EventItem, PaginationMeta } from "@/types";

export default function OrganizerBookingsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventFilter, setEventFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    api
      .get<EventItem[]>("/events/my-events", { params: { limit: 50 } })
      .then((res) => setEvents(res.data || []))
      .catch(() => {});
  }, []);

  const fetchBookings = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<BookingItem[]>("/bookings/organizer-bookings", {
        signal: controller.signal,
        params: {
          eventId: eventFilter === "ALL" ? undefined : eventFilter,
          status: statusFilter === "ALL" ? undefined : statusFilter,
          page,
          limit: 10,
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
          : "Failed to load bookings for your events."
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [eventFilter, statusFilter, page]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchBookings());
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchBookings]);

  const handleStatusChange = async (
    bookingId: string,
    targetStatus: "APPROVED" | "COMPLETED" | "CANCELLED"
  ) => {
    setUpdatingId(bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/status`, {
        status: targetStatus,
      });
      toast.success(
        targetStatus === "APPROVED"
          ? "Ticket approved!"
          : targetStatus === "COMPLETED"
            ? "Booking marked as completed."
            : "Booking cancelled & refunded."
      );
      setCancelTarget(null);
      void fetchBookings();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <RoleGuard allowedRoles={["ORGANIZER"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Event Bookings</h1>
          <p className="text-sm text-muted-foreground">
            Approve paid attendee tickets, mark attendance complete, or cancel
            and refund orders.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Select
            value={eventFilter}
            onValueChange={(val) => {
              setEventFilter(val);
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="Filter bookings by event" className="w-full sm:w-72">
              <SelectValue placeholder="Filter by Event" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All My Events</SelectItem>
              {events.map((ev) => (
                <SelectItem key={ev.id} value={ev.id}>
                  {ev.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="Filter bookings by status" className="w-full sm:w-48">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="PAID">Paid (Needs Approval)</SelectItem>
              <SelectItem value="APPROVED">Approved</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <SkeletonTable rows={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchBookings} />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No bookings match these filters"
            description="When attendees book tickets for your events, they will appear here for approval."
          />
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const busy = updatingId === booking.id;
              return (
                <Card key={booking.id} className="border-border/80 shadow-xs">
                  <CardContent className="p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm">
                          {booking.event?.title || "Event"}
                        </span>
                        <BookingStatusBadge status={booking.status} />
                        <PaymentStatusBadge status={booking.paymentStatus} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Attendee:{" "}
                        <span className="font-medium text-foreground">
                          {booking.user?.name || "Unknown"}
                        </span>{" "}
                        ({booking.user?.email})
                        {booking.attendeePhone
                          ? ` · ${booking.attendeePhone}`
                          : ""}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <span className="font-mono font-semibold">
                          {booking.quantity} ticket(s) ·{" "}
                          <span className="text-primary">
                            {formatCurrency(booking.totalAmount)}
                          </span>
                        </span>
                        <span className="text-muted-foreground">
                          Booked {formatDateTime(booking.createdAt)}
                        </span>
                      </div>
                      {booking.notes && (
                        <p className="text-xs text-muted-foreground">
                          Note: {booking.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {booking.status === "PAID" && (
                        <Button
                          size="sm"
                          disabled={busy}
                          onClick={() =>
                            handleStatusChange(booking.id, "APPROVED")
                          }
                        >
                          {busy ? (
                            <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="mr-1.5 size-3.5" />
                          )}
                          Approve Ticket
                        </Button>
                      )}
                      {booking.status === "APPROVED" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() =>
                            handleStatusChange(booking.id, "COMPLETED")
                          }
                        >
                          {busy ? (
                            <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                          ) : (
                            <CheckCheck className="mr-1.5 size-3.5" />
                          )}
                          Mark Completed
                        </Button>
                      )}
                      {(booking.status === "PENDING" ||
                        booking.status === "PAID" ||
                        booking.status === "APPROVED") && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setCancelTarget(booking)}
                        >
                          <XCircle className="mr-1.5 size-3.5" />
                          {booking.paymentStatus === "PAID"
                            ? "Cancel & Refund"
                            : "Cancel"}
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

        <ConfirmModal
          open={Boolean(cancelTarget)}
          onOpenChange={(open) => !open && setCancelTarget(null)}
          title="Cancel this attendee booking?"
          description={
            cancelTarget?.paymentStatus === "PAID"
              ? "This will refund the attendee's Stripe payment and atomically restore their seats back to your event."
              : "This will mark the pending booking as cancelled."
          }
          confirmLabel={
            cancelTarget?.paymentStatus === "PAID"
              ? "Cancel & Refund"
              : "Cancel Booking"
          }
          isLoading={Boolean(updatingId)}
          onConfirm={() => {
            if (cancelTarget) {
              void handleStatusChange(cancelTarget.id, "CANCELLED");
            }
          }}
        />
      </div>
    </RoleGuard>
  );
}
