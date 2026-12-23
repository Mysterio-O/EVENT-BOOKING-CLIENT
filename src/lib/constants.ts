import type {
  BookingStatus,
  EventCategory,
  EventStatus,
  PaymentStatus,
  Role,
} from "@/types";

export const EVENT_CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: "CONFERENCE", label: "Conference" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "CONCERT", label: "Concert" },
  { value: "SPORTS", label: "Sports" },
  { value: "MEETUP", label: "Meetup" },
  { value: "OTHER", label: "Other" },
];

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  CONFERENCE: "Conference",
  WORKSHOP: "Workshop",
  CONCERT: "Concert",
  SPORTS: "Sports",
  MEETUP: "Meetup",
  OTHER: "Other",
};

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  PUBLISHED: "Published",
  CANCELLED: "Cancelled",
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: "Pending Payment",
  PAID: "Paid",
  APPROVED: "Approved",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: "Unpaid",
  PAID: "Paid",
  REFUNDED: "Refunded",
};

export const ROLE_LABELS: Record<Role, string> = {
  ATTENDEE: "Attendee",
  ORGANIZER: "Organizer",
  ADMIN: "Admin",
};

export function getDashboardHomeByRole(role: Role): string {
  switch (role) {
    case "ADMIN":
      return "/dashboard/admin";
    case "ORGANIZER":
      return "/dashboard/organizer";
    case "ATTENDEE":
    default:
      return "/dashboard/attendee";
  }
}

export interface NavItem {
  label: string;
  href: string;
  icon:
    | "layout-dashboard"
    | "ticket"
    | "compass"
    | "calendar"
    | "plus-circle"
    | "clipboard-list"
    | "users"
    | "credit-card"
    | "user";
}

export const ROLE_NAV_ITEMS: Record<Role, NavItem[]> = {
  ATTENDEE: [
    { label: "Overview", href: "/dashboard/attendee", icon: "layout-dashboard" },
    {
      label: "My Bookings & Payments",
      href: "/dashboard/attendee/bookings",
      icon: "ticket",
    },
    { label: "Browse Events", href: "/events", icon: "compass" },
    { label: "My Profile", href: "/dashboard/profile", icon: "user" },
  ],
  ORGANIZER: [
    { label: "Overview", href: "/dashboard/organizer", icon: "layout-dashboard" },
    { label: "My Events", href: "/dashboard/organizer/events", icon: "calendar" },
    {
      label: "Create Event",
      href: "/dashboard/organizer/events/new",
      icon: "plus-circle",
    },
    {
      label: "Event Bookings",
      href: "/dashboard/organizer/bookings",
      icon: "clipboard-list",
    },
    { label: "My Profile", href: "/dashboard/profile", icon: "user" },
  ],
  ADMIN: [
    {
      label: "Platform Overview",
      href: "/dashboard/admin",
      icon: "layout-dashboard",
    },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: "users" },
    { label: "All Events", href: "/dashboard/admin/events", icon: "calendar" },
    {
      label: "All Bookings & Payments",
      href: "/dashboard/admin/bookings",
      icon: "credit-card",
    },
    { label: "My Profile", href: "/dashboard/profile", icon: "user" },
  ],
};

export const DEMO_ACCOUNTS = [
  {
    role: "ATTENDEE" as Role,
    label: "Attendee",
    email: "attendee@eventhive.dev",
    password: "Attendee@123",
  },
  {
    role: "ORGANIZER" as Role,
    label: "Organizer",
    email: "organizer@eventhive.dev",
    password: "Organizer@123",
  },
  {
    role: "ADMIN" as Role,
    label: "Admin",
    email: "admin@eventhive.dev",
    password: "Admin@123",
  },
];
