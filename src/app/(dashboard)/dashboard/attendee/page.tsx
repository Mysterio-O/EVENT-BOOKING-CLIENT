"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Ticket,
  CalendarCheck,
  CheckCircle2,
  DollarSign,
  ArrowRight,
  MapPin,
  Calendar,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StatCard } from "@/components/ui/StatCard";
import { SkeletonStatGrid, SkeletonTable } from "@/components/ui/SkeletonCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { BookingStatusBadge } from "@/components/bookings/BookingStatusBadge";
import { PaymentStatusBadge } from "@/components/bookings/PaymentStatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AttendeeStats } from "@/types";

export default function AttendeeOverviewPage() {
  const [stats, setStats] = useState<AttendeeStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<AttendeeStats>("/stats/attendee");
      setStats(res.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load your attendee stats."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => fetchStats());
  }, [fetchStats]);

  return (
    <RoleGuard allowedRoles={["ATTENDEE"]}>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Attendee Overview
            </h1>
            <p className="text-sm text-muted-foreground">
              Track your active tickets, payment history, and upcoming events.
            </p>
          </div>
          <Button asChild>
            <Link href="/events">
              Browse Events
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <SkeletonStatGrid count={4} />
            <SkeletonTable rows={4} />
          </div>
        ) : error || !stats ? (
          <ErrorState
            message={error || "Failed to load dashboard data."}
            onRetry={fetchStats}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Bookings"
                value={stats.summary.totalBookings}
                subtitle="All ticket orders"
                icon={<Ticket className="size-5" />}
              />
              <StatCard
                title="Upcoming Tickets"
                value={stats.summary.upcomingTickets}
                subtitle="Active paid & approved seats"
                icon={<CalendarCheck className="size-5" />}
                accentClassName="bg-emerald-500/10 text-emerald-600"
              />
              <StatCard
                title="Events Attended"
                value={stats.summary.completedEvents}
                subtitle="Completed bookings"
                icon={<CheckCircle2 className="size-5" />}
                accentClassName="bg-indigo-500/10 text-indigo-600"
              />
              <StatCard
                title="Total Spent"
                value={formatCurrency(stats.summary.totalSpent)}
                subtitle="Verified Stripe payments"
                icon={<DollarSign className="size-5" />}
                accentClassName="bg-amber-500/10 text-amber-600"
              />
            </div>

            <Card className="border-border/80 shadow-xs">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">
                  Recent Bookings
                </CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard/attendee/bookings">
                    View All
                    <ArrowRight className="ml-1.5 size-3.5" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                {stats.recentBookings.length === 0 ? (
                  <EmptyState
                    title="You haven't booked any tickets yet"
                    description="Explore live conferences, concerts, and workshops to reserve your first seat."
                    actionLabel="Explore Events"
                    actionHref="/events"
                  />
                ) : (
                  <div className="divide-y divide-border/70">
                    {stats.recentBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1 min-w-0">
                          <Link
                            href={`/events/${booking.eventId}`}
                            className="font-semibold text-sm hover:text-primary transition-colors block truncate"
                          >
                            {booking.event?.title || "Event"}
                          </Link>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            {booking.event?.eventDate && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="size-3.5" />
                                {formatDateTime(booking.event.eventDate)}
                              </span>
                            )}
                            {booking.event?.venue && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="size-3.5" />
                                {booking.event.venue}, {booking.event.city}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <span className="font-mono text-xs font-semibold">
                            {booking.quantity} ticket(s) ·{" "}
                            {formatCurrency(booking.totalAmount)}
                          </span>
                          <BookingStatusBadge status={booking.status} />
                          <PaymentStatusBadge status={booking.paymentStatus} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </RoleGuard>
  );
}
