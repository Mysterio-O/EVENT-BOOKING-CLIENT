"use client";

import React from "react";
import { Printer, Ticket, Calendar, MapPin, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BookingStatusBadge } from "@/components/bookings/BookingStatusBadge";
import { PaymentStatusBadge } from "@/components/bookings/PaymentStatusBadge";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { BookingItem } from "@/types";

interface TicketReceiptModalProps {
  booking: BookingItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TicketReceiptModal({
  booking,
  open,
  onOpenChange,
}: TicketReceiptModalProps) {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ticket className="size-5 text-primary" />
            Official Ticket &amp; Payment Receipt
          </DialogTitle>
        </DialogHeader>

        <div
          id="printable-ticket-receipt"
          className="rounded-xl border border-border bg-card p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-primary font-semibold">
                EventHive Pass
              </p>
              <h3 className="mt-1 text-lg font-bold leading-snug">
                {booking.event?.title || "Event Ticket"}
              </h3>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <BookingStatusBadge status={booking.status} />
              <PaymentStatusBadge status={booking.paymentStatus} />
            </div>
          </div>

          <div className="grid gap-2 text-sm text-muted-foreground">
            {booking.event?.eventDate && (
              <div className="flex items-center gap-2">
                <Calendar className="size-4 shrink-0 text-primary" />
                <span>{formatDateTime(booking.event.eventDate)}</span>
              </div>
            )}
            {booking.event?.venue && (
              <div className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-primary" />
                <span>
                  {booking.event.venue}, {booking.event.city}
                </span>
              </div>
            )}
          </div>

          <Separator className="border-dashed" />

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Booking Reference</p>
              <p className="font-mono text-xs font-semibold mt-0.5 break-all">
                {booking.id.slice(0, 13).toUpperCase()}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Tickets</p>
              <p className="font-mono font-semibold mt-0.5">
                {booking.quantity} × {formatCurrency(booking.unitPrice)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Paid At</p>
              <p className="text-xs font-medium mt-0.5">
                {booking.paidAt ? formatDateTime(booking.paidAt) : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Paid</p>
              <p className="font-mono text-base font-bold text-primary mt-0.5">
                {formatCurrency(booking.totalAmount)}
              </p>
            </div>
          </div>

          {booking.stripeSessionId && (
            <div className="rounded-lg bg-muted/60 px-3 py-2 text-xs">
              <span className="text-muted-foreground">Stripe Ref: </span>
              <span className="font-mono break-all">
                {booking.stripeSessionId}
              </span>
            </div>
          )}

          {booking.notes && (
            <div className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Notes: </span>
              {booking.notes}
            </div>
          )}

          <div className="flex items-center gap-2 pt-2 text-xs text-emerald-700">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>Server-verified via Stripe Checkout Sandbox</span>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 print:hidden">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 size-4" />
            Print / Save PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
