"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Ticket,
  DollarSign,
  Clock,
  PlusCircle,
  ClipboardList,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StatCard } from "@/components/ui/StatCard";
import { SimpleBarChart } from "@/components/ui/SimpleBarChart";
import { SkeletonStatGrid, SkeletonTable } from "@/components/ui/SkeletonCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { Button } from "@/components/ui/button";
import type { OrganizerStats } from "@/types";

export default function OrganizerOverviewPage() {
  const [stats, setStats] = useState<OrganizerStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<OrganizerStats>("/stats/organizer");
      setStats(res.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load organizer metrics."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => fetchStats());
  }, [fetchStats]);

  return (
    <RoleGuard allowedRoles={["ORGANIZER"]}>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Organizer Overview
            </h1>
            <p className="text-sm text-muted-foreground">
              Live revenue, seat sales, and pending ticket approvals for your
              events.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/organizer/bookings">
                <ClipboardList className="mr-2 size-4" />
                Review Bookings
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/organizer/events/new">
                <PlusCircle className="mr-2 size-4" />
                Create Event
              </Link>
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <SkeletonStatGrid count={4} />
            <SkeletonTable rows={4} />
          </div>
        ) : error || !stats ? (
          <ErrorState
            message={error || "Failed to load organizer stats."}
            onRetry={fetchStats}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Events Hosted"
                value={stats.summary.totalEvents}
                subtitle={`${stats.summary.publishedEvents} published`}
                icon={<Calendar className="size-5" />}
              />
              <StatCard
                title="Tickets Sold"
                value={stats.summary.ticketsSold}
                subtitle="Across verified paid orders"
                icon={<Ticket className="size-5" />}
                accentClassName="bg-sky-500/10 text-sky-600"
              />
              <StatCard
                title="Gross Revenue"
                value={formatCurrency(stats.summary.grossRevenue)}
                subtitle="Confirmed Stripe payouts"
                icon={<DollarSign className="size-5" />}
                accentClassName="bg-emerald-500/10 text-emerald-600"
              />
              <StatCard
                title="Awaiting Approval"
                value={stats.summary.pendingApprovals}
                subtitle="Paid tickets ready to approve"
                icon={<Clock className="size-5" />}
                accentClassName="bg-amber-500/10 text-amber-600"
              />
            </div>

            <SimpleBarChart
              title="Revenue by Event"
              description="Gross confirmed ticket sales per event from PostgreSQL"
              emptyMessage="Publish an event and receive bookings to see revenue breakdown here."
              data={stats.revenueByEvent.map((ev) => ({
                label: ev.title,
                value: ev.revenue,
                formattedValue: formatCurrency(ev.revenue),
                sublabel: `${ev.ticketsSold} sold · ${ev.availableSeats}/${ev.totalSeats} seats left`,
              }))}
            />
          </>
        )}
      </div>
    </RoleGuard>
  );
}
