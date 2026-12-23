"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { EventForm } from "@/components/events/EventForm";
import { ErrorState } from "@/components/ui/ErrorState";
import { SkeletonTable } from "@/components/ui/SkeletonCard";
import { Button } from "@/components/ui/button";
import type { EventItem } from "@/types";

export default function AdminEditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvent = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<EventItem>(`/events/${id}`);
      setEvent(res.data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load event details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void Promise.resolve().then(() => loadEvent());
  }, [loadEvent]);

  return (
    <RoleGuard allowedRoles={["ADMIN"]}>
      <div className="max-w-3xl space-y-6">
        <div className="space-y-1">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="-ml-2 text-muted-foreground"
          >
            <Link href="/dashboard/admin/events">
              <ArrowLeft className="mr-1.5 size-4" />
              Back to All Events
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">
            Admin Edit Event
          </h1>
          <p className="text-sm text-muted-foreground">
            Modify event details, pricing, or capacity across the platform.
          </p>
        </div>

        {isLoading ? (
          <SkeletonTable rows={5} />
        ) : error || !event ? (
          <ErrorState
            message={error || "Event not found."}
            onRetry={loadEvent}
          />
        ) : (
          <EventForm
            mode="edit"
            initialEvent={event}
            redirectHref="/dashboard/admin/events"
          />
        )}
      </div>
    </RoleGuard>
  );
}
