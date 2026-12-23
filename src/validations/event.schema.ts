import { z } from "zod";

export const EVENT_CATEGORY_VALUES = [
  "CONFERENCE",
  "WORKSHOP",
  "CONCERT",
  "SPORTS",
  "MEETUP",
  "OTHER",
] as const;

const baseEventFields = {
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title cannot exceed 120 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(3000, "Description cannot exceed 3000 characters"),
  category: z.enum(EVENT_CATEGORY_VALUES, {
    message: "Please select a category",
  }),
  venue: z
    .string()
    .trim()
    .min(2, "Venue must be at least 2 characters")
    .max(150, "Venue cannot exceed 150 characters"),
  city: z
    .string()
    .trim()
    .min(2, "City must be at least 2 characters")
    .max(80, "City cannot exceed 80 characters"),
  imageUrl: z.string().trim().url("Please provide a valid image URL"),
  price: z.coerce
    .number()
    .min(1, "Ticket price must be at least $1.00 for Stripe Checkout")
    .max(100000, "Ticket price cannot exceed $100,000"),
  totalSeats: z.coerce
    .number()
    .int("Total seats must be a whole number")
    .min(1, "Total seats must be at least 1")
    .max(100000, "Total seats cannot exceed 100,000"),
};

export const eventFormSchema = z.object({
  ...baseEventFields,
  eventDate: z
    .string()
    .min(1, "Event date and time is required")
    .refine((val) => {
      const parsed = new Date(val);
      return !Number.isNaN(parsed.getTime()) && parsed.getTime() > Date.now();
    }, "Event date must be in the future"),
});

export const editEventFormSchema = z.object({
  ...baseEventFields,
  eventDate: z
    .string()
    .min(1, "Event date and time is required")
    .refine((val) => !Number.isNaN(new Date(val).getTime()), "Invalid event date"),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;
