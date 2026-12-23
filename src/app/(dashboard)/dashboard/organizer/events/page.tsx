"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  PlusCircle,
  Search,
  Pencil,
  Ban,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/format";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonTable } from "@/components/ui/SkeletonCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import type { EventItem, PaginationMeta } from "@/types";

export default function OrganizerEventsPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [confirmAction, setConfirmAction] = useState<{
    type: "cancel" | "delete";
    event: EventItem;
  } | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchMyEvents = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<EventItem[]>("/events/my-events", {
        signal: controller.signal,
        params: {
          search: debouncedSearch.trim() || undefined,
          status: statusFilter === "ALL" ? undefined : statusFilter,
          page,
          limit: 10,
        },
      });
      if (!controller.signal.aborted) {
        setEvents(res.data || []);
        setMeta(res.meta || null);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(
        err instanceof ApiError ? err.message : "Failed to load your events."
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [debouncedSearch, statusFilter, page]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchMyEvents());
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchMyEvents]);

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setIsActionLoading(true);
    try {
      if (confirmAction.type === "cancel") {
        // Minimal partial PATCH payload omitting eventDate/totalSeats
        await api.patch(`/events/${confirmAction.event.id}`, {
          status: "CANCELLED",
        });
        toast.success("Event marked as cancelled.");
      } else {
        await api.delete(`/events/${confirmAction.event.id}`);
        toast.success("Event deleted permanently.");
      }
      setConfirmAction(null);
      void fetchMyEvents();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Action failed. Try again."
      );
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <RoleGuard allowedRoles={["ORGANIZER"]}>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">My Events</h1>
            <p className="text-sm text-muted-foreground">
              Manage events you own — edit details, cancel listings, or remove
              events with no active paid bookings.
            </p>
          </div>
          <Button asChild>
            <Link href="/dashboard/organizer/events/new">
              <PlusCircle className="mr-2 size-4" />
              Create Event
            </Link>
          </Button>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search your events"
              placeholder="Search your events..."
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
            <SelectTrigger aria-label="Filter events by status" className="w-full sm:w-44">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="PUBLISHED">Published</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <SkeletonTable rows={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchMyEvents} />
        ) : events.length === 0 ? (
          <EmptyState
            title="No events found"
            description="You haven't created any events matching this filter yet."
            actionLabel="Create Your First Event"
            actionHref="/dashboard/organizer/events/new"
          />
        ) : (
          <Card className="border-border/80 shadow-xs">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Seats</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events.map((ev) => (
                      <TableRow key={ev.id}>
                        <TableCell className="min-w-[220px]">
                          <div className="space-y-0.5">
                            <Link
                              href={`/events/${ev.id}`}
                              className="font-semibold text-sm hover:text-primary inline-flex items-center gap-1"
                            >
                              {ev.title}
                              <ExternalLink className="size-3 text-muted-foreground" />
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              {CATEGORY_LABELS[ev.category]} · {ev.venue},{" "}
                              {ev.city}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap">
                          {formatDate(ev.eventDate)}
                        </TableCell>
                        <TableCell className="font-mono text-xs font-semibold">
                          {formatCurrency(ev.price)}
                        </TableCell>
                        <TableCell className="font-mono text-xs whitespace-nowrap">
                          {ev.availableSeats} / {ev.totalSeats}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              ev.status === "PUBLISHED"
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                : "border-rose-300 bg-rose-50 text-rose-800"
                            }
                          >
                            {ev.status === "PUBLISHED"
                              ? "Published"
                              : "Cancelled"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button variant="ghost" size="sm" asChild>
                              <Link
                                href={`/dashboard/organizer/events/${ev.id}/edit`}
                              >
                                <Pencil className="size-3.5 mr-1" />
                                Edit
                              </Link>
                            </Button>
                            {ev.status === "PUBLISHED" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-amber-700 hover:text-amber-800 hover:bg-amber-50"
                                onClick={() =>
                                  setConfirmAction({
                                    type: "cancel",
                                    event: ev,
                                  })
                                }
                              >
                                <Ban className="size-3.5 mr-1" />
                                Cancel
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Delete ${ev.title}`}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() =>
                                setConfirmAction({ type: "delete", event: ev })
                              }
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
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
              ? `Cancel "${confirmAction.event.title}"?`
              : `Delete "${confirmAction?.event.title}"?`
          }
          description={
            confirmAction?.type === "cancel"
              ? "Cancelling this event stops all new ticket bookings while preserving existing booking records."
              : "This permanently deletes the event. Events with active paid or approved bookings cannot be deleted."
          }
          confirmLabel={
            confirmAction?.type === "cancel" ? "Cancel Event" : "Delete Event"
          }
          isLoading={isActionLoading}
          onConfirm={handleConfirm}
        />
      </div>
    </RoleGuard>
  );
}
