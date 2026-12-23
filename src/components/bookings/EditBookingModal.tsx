"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { editBookingSchema } from "@/validations/booking.schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BookingItem } from "@/types";

interface EditBookingModalProps {
  booking: BookingItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated: (updated: BookingItem) => void;
}

export function EditBookingModal({
  booking,
  open,
  onOpenChange,
  onUpdated,
}: EditBookingModalProps) {
  const [quantityInput, setQuantityInput] = useState(
    String(booking?.quantity ?? 1)
  );
  const [attendeePhone, setAttendeePhone] = useState(booking?.attendeePhone || "");
  const [notes, setNotes] = useState(booking?.notes || "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const canEditQuantity = booking?.status === "PENDING";
  const maxEditableQty = Math.min(
    10,
    Math.max(1, booking?.event?.availableSeats ?? 10)
  );

  if (!booking) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    const parsedQty = Number(quantityInput);

    const payload: Record<string, unknown> = {
      attendeePhone: attendeePhone.trim() || null,
      notes: notes.trim() || null,
    };
    if (canEditQuantity) {
      payload.quantity = parsedQty;
    }

    const parsed = editBookingSchema.safeParse({
      quantity: canEditQuantity ? parsedQty : undefined,
      attendeePhone: attendeePhone.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "");
        if (key && !errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    if (canEditQuantity && parsedQty > maxEditableQty) {
      setFieldErrors({
        quantity: `Only ${maxEditableQty} ticket(s) available for this event`,
      });
      return;
    }

    setIsSaving(true);
    try {
      const res = await api.patch<BookingItem>(
        `/bookings/${booking.id}`,
        payload
      );
      toast.success("Booking updated successfully.");
      onUpdated(res.data);
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        toast.error(err.message);
      } else {
        toast.error("Failed to update booking.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Booking Details</DialogTitle>
          <DialogDescription>
            {booking.event?.title || "Event booking"} —{" "}
            {canEditQuantity
              ? "You can update ticket quantity, phone number, and notes while payment is pending."
              : "You can update your contact phone and attendee notes."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {canEditQuantity && (
            <div className="space-y-1.5">
              <Label htmlFor="edit-qty">Ticket Quantity (1–{maxEditableQty})</Label>
              <Input
                id="edit-qty"
                type="number"
                min={1}
                max={maxEditableQty}
                value={quantityInput}
                onChange={(e) => setQuantityInput(e.target.value)}
              />
              {fieldErrors.quantity && (
                <p className="text-xs text-destructive">
                  {fieldErrors.quantity}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="edit-phone">Phone Number</Label>
            <Input
              id="edit-phone"
              type="tel"
              placeholder="+1 (555) 234-5678"
              value={attendeePhone}
              onChange={(e) => setAttendeePhone(e.target.value)}
            />
            {fieldErrors.attendeePhone && (
              <p className="text-xs text-destructive">
                {fieldErrors.attendeePhone}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-notes">Notes</Label>
            <Textarea
              id="edit-notes"
              rows={3}
              placeholder="Special requests or notes for the organizer..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            {fieldErrors.notes && (
              <p className="text-xs text-destructive">{fieldErrors.notes}</p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 size-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
