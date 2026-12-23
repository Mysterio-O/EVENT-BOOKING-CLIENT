"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { EventForm } from "@/components/events/EventForm";
import { Button } from "@/components/ui/button";

export default function OrganizerCreateEventPage() {
  return (
    <RoleGuard allowedRoles={["ORGANIZER"]}>
      <div className="max-w-3xl space-y-6">
        <div className="space-y-1">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="-ml-2 text-muted-foreground"
          >
            <Link href="/dashboard/organizer/events">
              <ArrowLeft className="mr-1.5 size-4" />
              Back to My Events
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">
            Create New Event
          </h1>
          <p className="text-sm text-muted-foreground">
            Fill in the details below to publish a live ticketed event on
            EventHive.
          </p>
        </div>

        <EventForm mode="create" redirectHref="/dashboard/organizer/events" />
      </div>
    </RoleGuard>
  );
}
