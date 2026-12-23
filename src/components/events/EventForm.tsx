"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, PlusCircle, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { EVENT_CATEGORIES } from "@/lib/constants";
import { toDateTimeLocalValue, toNumber } from "@/lib/format";
import { editEventFormSchema, eventFormSchema } from "@/validations/event.schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EventCategory, EventItem } from "@/types";

interface EventFormProps {
  mode: "create" | "edit";
  initialEvent?: EventItem;
  redirectHref: string;
}

export function EventForm({ mode, initialEvent, redirectHref }: EventFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialEvent?.title || "");
  const [description, setDescription] = useState(
    initialEvent?.description || ""
  );
  const [category, setCategory] = useState<EventCategory>(
    initialEvent?.category || "CONFERENCE"
  );
  const [venue, setVenue] = useState(initialEvent?.venue || "");
  const [city, setCity] = useState(initialEvent?.city || "");
  const [eventDate, setEventDate] = useState(
    initialEvent?.eventDate ? toDateTimeLocalValue(initialEvent.eventDate) : ""
  );
  const [imageUrl, setImageUrl] = useState(initialEvent?.imageUrl || "");
  const [price, setPrice] = useState(
    initialEvent ? String(toNumber(initialEvent.price)) : "25"
  );
  const [totalSeats, setTotalSeats] = useState(
    initialEvent ? String(initialEvent.totalSeats) : "100"
  );
  const [previewError, setPreviewError] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    const rawValues = {
      title,
      description,
      category,
      venue,
      city,
      eventDate,
      imageUrl,
      price,
      totalSeats,
    };

    const isDateChanged =
      mode === "create" ||
      !initialEvent ||
      eventDate !== toDateTimeLocalValue(initialEvent.eventDate);

    const schema = isDateChanged ? eventFormSchema : editEventFormSchema;
    const parsed = schema.safeParse(rawValues);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "");
        if (key && !errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      toast.error("Please fix the highlighted form errors.");
      return;
    }

    setIsSubmitting(true);
    try {
      const isoDate = new Date(parsed.data.eventDate).toISOString();

      if (mode === "create") {
        await api.post<EventItem>("/events", {
          ...parsed.data,
          eventDate: isoDate,
        });
        toast.success("Event published successfully!");
      } else if (initialEvent) {
        const patchPayload: Record<string, unknown> = {
          title: parsed.data.title,
          description: parsed.data.description,
          category: parsed.data.category,
          venue: parsed.data.venue,
          city: parsed.data.city,
          imageUrl: parsed.data.imageUrl,
          price: parsed.data.price,
        };
        // Only send eventDate or totalSeats if changed from original
        if (isDateChanged) {
          patchPayload.eventDate = isoDate;
        }
        if (parsed.data.totalSeats !== initialEvent.totalSeats) {
          patchPayload.totalSeats = parsed.data.totalSeats;
        }
        await api.patch<EventItem>(`/events/${initialEvent.id}`, patchPayload);
        toast.success("Event updated successfully!");
      }

      router.push(redirectHref);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        toast.error(err.message);
      } else {
        toast.error("Failed to save event. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-border/80 shadow-xs">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="event-title">Event Title</Label>
              <Input
                id="event-title"
                placeholder="e.g., Full-Stack Web Summit 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-invalid={Boolean(fieldErrors.title)}
              />
              {fieldErrors.title && (
                <p className="text-xs text-destructive">{fieldErrors.title}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-category">Category</Label>
              <Select
                value={category}
                onValueChange={(val) => setCategory(val as EventCategory)}
              >
                <SelectTrigger id="event-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldErrors.category && (
                <p className="text-xs text-destructive">
                  {fieldErrors.category}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-date">Event Date &amp; Time</Label>
              <Input
                id="event-date"
                type="datetime-local"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                aria-invalid={Boolean(fieldErrors.eventDate)}
              />
              {fieldErrors.eventDate && (
                <p className="text-xs text-destructive">
                  {fieldErrors.eventDate}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-venue">Venue</Label>
              <Input
                id="event-venue"
                placeholder="e.g., Grand Convention Hall"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                aria-invalid={Boolean(fieldErrors.venue)}
              />
              {fieldErrors.venue && (
                <p className="text-xs text-destructive">{fieldErrors.venue}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-city">City</Label>
              <Input
                id="event-city"
                placeholder="e.g., Austin, TX"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-invalid={Boolean(fieldErrors.city)}
              />
              {fieldErrors.city && (
                <p className="text-xs text-destructive">{fieldErrors.city}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-price">Ticket Price (USD, min $1.00)</Label>
              <Input
                id="event-price"
                type="number"
                step="0.01"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                aria-invalid={Boolean(fieldErrors.price)}
              />
              {fieldErrors.price && (
                <p className="text-xs text-destructive">{fieldErrors.price}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-seats">Total Seats</Label>
              <Input
                id="event-seats"
                type="number"
                min="1"
                step="1"
                value={totalSeats}
                onChange={(e) => setTotalSeats(e.target.value)}
                aria-invalid={Boolean(fieldErrors.totalSeats)}
              />
              {fieldErrors.totalSeats && (
                <p className="text-xs text-destructive">
                  {fieldErrors.totalSeats}
                </p>
              )}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="event-image">Cover Image URL</Label>
              <Input
                id="event-image"
                type="url"
                placeholder="https://images.unsplash.com/photo-..."
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setPreviewError(false);
                }}
                aria-invalid={Boolean(fieldErrors.imageUrl)}
              />
              {fieldErrors.imageUrl && (
                <p className="text-xs text-destructive">
                  {fieldErrors.imageUrl}
                </p>
              )}

              {imageUrl.trim() && (
                <div className="mt-2 overflow-hidden rounded-lg border border-border bg-muted aspect-[16/7] max-w-md flex items-center justify-center">
                  {previewError ? (
                    <div className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                      <ImageIcon className="size-5" />
                      <span>Preview unavailable for this URL</span>
                    </div>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={imageUrl}
                      alt="Event cover preview"
                      onError={() => setPreviewError(true)}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              )}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="event-description">Description</Label>
              <Textarea
                id="event-description"
                rows={5}
                placeholder="Describe the schedule, speakers, highlights, and what attendees should expect..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                aria-invalid={Boolean(fieldErrors.description)}
              />
              {fieldErrors.description && (
                <p className="text-xs text-destructive">
                  {fieldErrors.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-border/70">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => router.push(redirectHref)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : mode === "create" ? (
                <PlusCircle className="mr-2 size-4" />
              ) : (
                <Save className="mr-2 size-4" />
              )}
              {mode === "create" ? "Publish Event" : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
