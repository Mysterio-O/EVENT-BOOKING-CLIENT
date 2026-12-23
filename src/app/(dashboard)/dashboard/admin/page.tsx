"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Calendar,
  Ticket,
  DollarSign,
  ArrowRight,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StatCard } from "@/components/ui/StatCard";
import { SimpleBarChart } from "@/components/ui/SimpleBarChart";
import { SkeletonStatGrid, SkeletonTable } from "@/components/ui/SkeletonCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { BookingStatusBadge } from "@/components/bookings/BookingStatusBadge";
import { PaymentStatusBadge } from "@/components/bookings/PaymentStatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AdminStats } from "@/types";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<AdminStats>("/stats/admin");
      setStats(res.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load platform analytics."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => fetchStats());
  }, [fetchStats]);

  return (
    <RoleGuard allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Admin Platform Overview
            </h1>
            <p className="text-sm text-muted-foreground">
              Real-time platform KPIs, revenue by category, and latest Stripe
              payment activity.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/admin/users">Manage Users</Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/admin/bookings">Payments Ledger</Link>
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
            message={error || "Failed to load platform stats."}
            onRetry={fetchStats}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Users"
                value={stats.users.total}
                subtitle={`${stats.users.attendees} Att · ${stats.users.organizers} Org · ${stats.users.admins} Adm (${stats.users.blocked} blocked)`}
                icon={<Users className="size-5" />}
              />
              <StatCard
                title="Total Events"
                value={stats.events.total}
                subtitle={`${stats.events.published} published · ${stats.events.cancelled} cancelled`}
                icon={<Calendar className="size-5" />}
                accentClassName="bg-sky-500/10 text-sky-600"
              />
              <StatCard
                title="Total Bookings"
                value={stats.bookings.total}
                subtitle={`${stats.bookings.paid + stats.bookings.approved + stats.bookings.completed} confirmed · ${stats.bookings.pending} pending`}
                icon={<Ticket className="size-5" />}
                accentClassName="bg-indigo-500/10 text-indigo-600"
              />
              <StatCard
                title="Platform Revenue"
                value={formatCurrency(stats.revenue.totalRevenue)}
                subtitle={`${stats.revenue.totalTicketsSold} paid tickets sold`}
                icon={<DollarSign className="size-5" />}
                accentClassName="bg-emerald-500/10 text-emerald-600"
              />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <SimpleBarChart
                title="Revenue & Sales by Category"
                description="Aggregated directly from verified paid bookings"
                data={stats.revenueByCategory.map((row) => ({
                  label: CATEGORY_LABELS[row.category],
                  value: row.revenue,
                  formattedValue: formatCurrency(row.revenue),
                  sublabel: `${row.bookingsCount} orders · ${row.ticketsSold} tickets sold`,
                }))}
              />

              <Card className="border-border/80 shadow-xs">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-base font-semibold">
                    Recent Payment Activity
                  </CardTitle>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/dashboard/admin/bookings">
                      Full Ledger
                      <ArrowRight className="ml-1.5 size-3.5" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  {stats.recentPayments.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No payment activity recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-border/70">
                      {stats.recentPayments.map((payment) => (
                        <div
                          key={payment.id}
                          className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">
                              {payment.event?.title || "Event"}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {payment.user?.name} ·{" "}
                              {formatDateTime(payment.updatedAt)}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className="font-mono text-xs font-bold">
                              {formatCurrency(payment.totalAmount)}
                            </span>
                            <div className="flex items-center gap-1">
                              <BookingStatusBadge status={payment.status} />
                              <PaymentStatusBadge status={payment.paymentStatus} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </RoleGuard>
  );
}
