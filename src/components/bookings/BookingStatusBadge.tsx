import React from "react";
import { Badge } from "@/components/ui/badge";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import type { BookingStatus } from "@/types";

const STATUS_STYLES: Record<BookingStatus, string> = {
  PENDING: "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-50",
  PAID: "border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-50",
  APPROVED:
    "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-50",
  COMPLETED:
    "border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-50",
  CANCELLED: "border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-50",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <Badge
      variant="outline"
      className={`font-medium text-xs ${STATUS_STYLES[status]}`}
    >
      {BOOKING_STATUS_LABELS[status]}
    </Badge>
  );
}
