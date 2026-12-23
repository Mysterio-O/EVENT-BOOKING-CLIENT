import { z } from "zod";

export const createBookingSchema = z.object({
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Book at least 1 ticket")
    .max(10, "Maximum 10 tickets per order"),
  attendeePhone: z
    .string()
    .trim()
    .max(30, "Phone number cannot exceed 30 characters")
    .optional(),
  notes: z
    .string()
    .trim()
    .max(500, "Notes cannot exceed 500 characters")
    .optional(),
});

export const editBookingSchema = z.object({
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Minimum 1 ticket")
    .max(10, "Maximum 10 tickets")
    .optional(),
  attendeePhone: z
    .string()
    .trim()
    .max(30, "Phone number cannot exceed 30 characters")
    .optional(),
  notes: z
    .string()
    .trim()
    .max(500, "Notes cannot exceed 500 characters")
    .optional(),
});

export type CreateBookingFormValues = z.infer<typeof createBookingSchema>;
export type EditBookingFormValues = z.infer<typeof editBookingSchema>;
