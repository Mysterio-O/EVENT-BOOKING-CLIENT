export type Role = "ATTENDEE" | "ORGANIZER" | "ADMIN";

export type AuthProviderType = "CREDENTIALS" | "GOOGLE";

export type EventCategory =
  | "CONFERENCE"
  | "WORKSHOP"
  | "CONCERT"
  | "SPORTS"
  | "MEETUP"
  | "OTHER";

export type EventStatus = "PUBLISHED" | "CANCELLED";

export type BookingStatus =
  | "PENDING"
  | "PAID"
  | "APPROVED"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PAID" | "REFUNDED";

export interface User {
  id: string;
  name: string;
  email: string;
  googleId: string | null;
  authProvider: AuthProviderType;
  avatarUrl: string | null;
  role: Role;
  isBlocked: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    organizedEvents: number;
    bookings: number;
  };
}

export interface OrganizerSummary {
  id: string;
  name: string;
  email?: string;
  avatarUrl: string | null;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  venue: string;
  city: string;
  eventDate: string;
  imageUrl: string;
  price: string | number;
  totalSeats: number;
  availableSeats: number;
  status: EventStatus;
  organizerId: string;
  createdAt: string;
  updatedAt: string;
  organizer?: OrganizerSummary;
  _count?: {
    bookings: number;
  };
}

export interface EventSummary {
  id: string;
  title: string;
  category: EventCategory;
  venue: string;
  city: string;
  eventDate: string;
  imageUrl: string;
  price?: string | number;
  availableSeats?: number;
  totalSeats?: number;
  status?: EventStatus;
  organizerId?: string;
  organizer?: OrganizerSummary;
}

export interface BookingUserSummary {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
}

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  quantity: number;
  unitPrice: string | number;
  totalAmount: string | number;
  attendeePhone: string | null;
  notes: string | null;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  event?: EventSummary;
  user?: BookingUserSummary;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  message: string;
  meta?: PaginationMeta;
  data: T;
}

export interface ApiErrorSource {
  path: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errorSources?: ApiErrorSource[];
}

export interface AuthResponseData {
  accessToken: string;
  user: User;
}

export interface CreateBookingResponseData {
  booking: BookingItem;
  checkoutUrl: string | null;
}

export interface AttendeeStats {
  summary: {
    totalBookings: number;
    upcomingTickets: number;
    completedEvents: number;
    totalSpent: number;
  };
  statusCounts: Record<string, number>;
  recentBookings: BookingItem[];
}

export interface OrganizerEventRevenue {
  eventId: string;
  title: string;
  ticketsSold: number;
  revenue: number;
  totalSeats: number;
  availableSeats: number;
}

export interface OrganizerStats {
  summary: {
    totalEvents: number;
    publishedEvents: number;
    ticketsSold: number;
    grossRevenue: number;
    pendingApprovals: number;
  };
  revenueByEvent: OrganizerEventRevenue[];
}

export interface CategoryRevenueRow {
  category: EventCategory;
  bookingsCount: number;
  ticketsSold: number;
  revenue: number;
}

export interface AdminStats {
  users: {
    total: number;
    attendees: number;
    organizers: number;
    admins: number;
    blocked: number;
  };
  events: {
    total: number;
    published: number;
    cancelled: number;
  };
  bookings: {
    total: number;
    pending: number;
    paid: number;
    approved: number;
    completed: number;
    cancelled: number;
  };
  revenue: {
    totalRevenue: number;
    totalTicketsSold: number;
  };
  revenueByCategory: CategoryRevenueRow[];
  recentPayments: BookingItem[];
}
