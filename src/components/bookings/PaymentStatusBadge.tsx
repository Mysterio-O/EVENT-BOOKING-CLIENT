import React from "react";
import { Badge } from "@/components/ui/badge";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";
import type { PaymentStatus } from "@/types";

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  UNPAID: "border-zinc-300 bg-zinc-100 text-zinc-700 hover:bg-zinc-100",
  PAID: "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-50",
  REFUNDED: "border-purple-300 bg-purple-50 text-purple-800 hover:bg-purple-50",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge
      variant="outline"
      className={`font-mono text-[11px] font-medium ${PAYMENT_STYLES[status]}`}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}
