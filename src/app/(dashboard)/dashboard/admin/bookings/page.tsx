"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Search,
  CheckCircle2,
  CheckCheck,
  XCircle,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { BookingStatusBadge } from "@/components/bookings/BookingStatusBadge";
import { PaymentStatusBadge } from "@/components/bookings/PaymentStatusBadge";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonTable } from "@/components/ui/SkeletonCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import type { BookingItem, PaginationMeta } from "@/types";

export default function AdminBookingsPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: "cancel" | "delete";
    booking: BookingItem;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchBookings = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<BookingItem[]>("/bookings", {
        signal: controller.signal,
        params: {
          search: debouncedSearch.trim() || undefined,
          status: statusFilter === "ALL" ? undefined : statusFilter,
          paymentStatus: paymentFilter === "ALL" ? undefined : paymentFilter,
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
          : "Failed to load global bookings ledger."
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [debouncedSearch, statusFilter, paymentFilter, page]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchBookings());
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchBookings]);

  const handleStatusUpdate = async (
    bookingId: string,
    status: "APPROVED" | "COMPLETED" | "CANCELLED"
  ) => {
    setBusyId(bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status });
      toast.success(`Booking status updated to ${status}.`);
      setConfirmAction(null);
      void fetchBookings();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (bookingId: string) => {
    setBusyId(bookingId);
    try {
      await api.delete(`/bookings/${bookingId}`);
      toast.success("Booking record deleted.");
      setConfirmAction(null);
      void fetchBookings();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to delete booking."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <RoleGuard allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            All Bookings &amp; Payments Ledger
          </h1>
          <p className="text-sm text-muted-foreground">
            Complete platform-wide view of Stripe payments, booking lifecycle
            states, and administrative controls.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search bookings by attendee, email, or event title"
              placeholder="Search by attendee, email, or event title..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="Filter bookings by status" className="w-full sm:w-44">
              <SelectValue placeholder="Booking Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="PAID">Paid</SelectItem>
              <SelectItem value="APPROVED">Approved</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={paymentFilter}
            onValueChange={(val) => {
              setPaymentFilter(val);
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="Filter bookings by payment status" className="w-full sm:w-44">
              <SelectValue placeholder="Payment Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Payments</SelectItem>
              <SelectItem value="UNPAID">Unpaid</SelectItem>
              <SelectItem value="PAID">Paid</SelectItem>
              <SelectItem value="REFUNDED">Refunded</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <SkeletonTable rows={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchBookings} />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No bookings match your filters"
            description="Adjust your search term or status filter to inspect other orders."
          />
        ) : (
          <Card className="border-border/80 shadow-xs">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event &amp; Stripe Ref</TableHead>
                      <TableHead>Attendee</TableHead>
                      <TableHead>Qty / Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead className="text-right">Controls</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((b) => {
                      const busy = busyId === b.id;
                      return (
                        <TableRow key={b.id}>
                          <TableCell className="min-w-[220px]">
                            <p className="text-sm font-semibold">
                              {b.event?.title || "Event"}
                            </p>
                            <p className="font-mono text-[11px] text-muted-foreground">
                              {b.stripeSessionId
                                ? `${b.stripeSessionId.slice(0, 22)}...`
                                : "No Stripe session"}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {formatDate(b.createdAt)}
                            </p>
                          </TableCell>
                          <TableCell className="text-xs">
                            <p className="font-medium">
                              {b.user?.name || "—"}
                            </p>
                            <p className="text-muted-foreground">
                              {b.user?.email || ""}
                            </p>
                          </TableCell>
                          <TableCell className="font-mono text-xs whitespace-nowrap">
                            <p className="font-semibold">
                              {formatCurrency(b.totalAmount)}
                            </p>
                            <p className="text-muted-foreground">
                              {b.quantity} ticket(s)
                            </p>
                          </TableCell>
                          <TableCell>
                            <BookingStatusBadge status={b.status} />
                          </TableCell>
                          <TableCell>
                            <PaymentStatusBadge status={b.paymentStatus} />
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              {b.status === "PAID" && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  disabled={busy}
                                  title="Approve Ticket"
                                  aria-label={`Approve ticket for ${b.user?.name || "attendee"}`}
                                  onClick={() =>
                                    handleStatusUpdate(b.id, "APPROVED")
                                  }
                                >
                                  <CheckCircle2 className="size-4 text-emerald-600" />
                                </Button>
                              )}
                              {b.status === "APPROVED" && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  disabled={busy}
                                  title="Mark Completed"
                                  aria-label={`Mark booking completed for ${b.user?.name || "attendee"}`}
                                  onClick={() =>
                                    handleStatusUpdate(b.id, "COMPLETED")
                                  }
                                >
                                  <CheckCheck className="size-4 text-indigo-600" />
                                </Button>
                              )}
                              {(b.status === "PENDING" ||
                                b.status === "PAID" ||
                                b.status === "APPROVED") && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  disabled={busy}
                                  title="Cancel Booking"
                                  aria-label={`Cancel booking for ${b.user?.name || "attendee"}`}
                                  onClick={() =>
                                    setConfirmAction({
                                      type: "cancel",
                                      booking: b,
                                    })
                                  }
                                >
                                  <XCircle className="size-4 text-amber-600" />
                                </Button>
                              )}
                              {(b.status === "PENDING" ||
                                b.status === "CANCELLED") && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  disabled={busy}
                                  title="Delete Record"
                                  aria-label={`Delete booking record for ${b.user?.name || "attendee"}`}
                                  onClick={() =>
                                    setConfirmAction({
                                      type: "delete",
                                      booking: b,
                                    })
                                  }
                                >
                                  <Trash2 className="size-4 text-destructive" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              <div className="px-4 pb-4">
                <Pagination meta={meta} onPageChange={setPage} />
              </div>
            </CardContent>
          </Card>
        )}

        <ConfirmModal
          open={Boolean(confirmAction)}
          onOpenChange={(open) => !open && setConfirmAction(null)}
          title={
            confirmAction?.type === "cancel"
              ? "Cancel this booking?"
              : "Delete this booking record?"
          }
          description={
            confirmAction?.type === "cancel"
              ? confirmAction.booking.paymentStatus === "PAID"
                ? "Cancelling a paid order will trigger a Stripe Sandbox refund and restore seats atomically."
                : "Marks this pending booking as cancelled."
              : "Permanently deletes this booking from PostgreSQL."
          }
          confirmLabel={
            confirmAction?.type === "cancel"
              ? "Cancel Booking"
              : "Delete Record"
          }
          isLoading={Boolean(busyId)}
          onConfirm={() => {
            if (!confirmAction) return;
            if (confirmAction.type === "cancel") {
              void handleStatusUpdate(confirmAction.booking.id, "CANCELLED");
            } else {
              void handleDelete(confirmAction.booking.id);
            }
          }}
        />
      </div>
    </RoleGuard>
  );
}
