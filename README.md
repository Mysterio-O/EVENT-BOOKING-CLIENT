# EventHive — Event Ticket Booking Platform (Frontend Client)

> **One-line summary:** Event Ticket Booking Platform with Stripe Sandbox checkout, atomic seat inventory, and role-based dashboards (**Roles:** `ATTENDEE`, `ORGANIZER`, `ADMIN`).

---

## Live Links & Repositories

- **Live Client App:** `https://<your-client>.vercel.app` *(update after deploying to Vercel)*
- **Live Server API:** `https://<your-server-url>/api/v1/health` *(update after deploying)*
- **Client Repository:** `https://github.com/<your-username>/<client-repo>` *(update after pushing)*
- **Server Repository:** https://github.com/Mysterio-O/EVENT-BOOKING-SERVER

---

## Problem Statement

Event organizers often struggle with manual ticket tracking, seat overselling during concurrent checkouts, and unverified payment confirmations, while attendees lack a clean storefront to discover events, pay securely online, and track ticket approval status. **EventHive** solves this with a responsive Next.js App Router storefront and three dedicated role-based dashboards powered by a PostgreSQL + Prisma + Express API.

---

## Roles & Permissions

| Role | Dashboard Route | Key Capabilities |
| :--- | :--- | :--- |
| **`ATTENDEE`** | `/dashboard/attendee` | Browse/search/filter events, book tickets & pay via Stripe Checkout Sandbox, resume pending payments, print/download PDF ticket receipts, edit own booking details/quantity, cancel eligible bookings, delete pending/cancelled bookings, and view personal stats. |
| **`ORGANIZER`** | `/dashboard/organizer` | Create, edit, cancel, and delete **only their own** events, monitor live revenue-by-event charts, view bookings on their events, approve paid tickets (`PAID → APPROVED`), mark attendance complete (`APPROVED → COMPLETED`), and cancel/refund bookings. |
| **`ADMIN`** | `/dashboard/admin` | View platform-wide KPIs & category revenue charts, search/filter all users, change user roles, block/unblock users (with self-lockout protection), manage all platform events, and inspect/manage the global bookings & payments ledger. |

---

## Test Login Credentials (Seeded in Neon DB)

*(Also available via the **1-Click Demo Login** bar on `/login`!)*

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@eventhive.dev` | `Admin@123` |
| **Organizer** | `organizer@eventhive.dev` | `Organizer@123` |
| **Attendee** | `attendee@eventhive.dev` | `Attendee@123` |

---

## Key Features

- **Public Storefront & URL-Driven Catalog (`/`, `/events`, `/events/[id]`):**
  - Debounced server-side keyword search (`title`/`venue`/`city`), category filter, city filter, min/max price filter, multi-option sorting, and numbered pagination synced to URL query parameters.
  - Live `availableSeats / totalSeats` capacity bar and sticky ticket booking widget.
- **Complete Stripe Sandbox Checkout Flow (`/checkout/success`, `/checkout/cancel`):**
  - Creates a `PENDING` booking, redirects to Stripe Checkout Sandbox, verifies payment server-side via `POST /api/v1/bookings/verify-payment` (idempotent), and displays a **Printable / Save-as-PDF Ticket Receipt** (`TicketReceiptModal`).
- **Authentication & Hard-Reload Protected Routes (`/login`, `/register`, `src/proxy.ts`):**
  - Email/password auth + Google OAuth (`@react-oauth/google` sending Google `idToken` to Express).
  - Hard reloading (F5) any protected route (`/dashboard/*`, `/checkout/*`) never breaks or flashes unauthorized content; logged-out visitors are redirected to `/login?redirect=<intended>` and returned seamlessly after sign-in.
- **Responsive UI & Complete Async States:**
  - Built with Tailwind CSS v4 + `shadcn/ui` components across mobile, tablet, and desktop breakpoints, with shimmer skeletons, empty states, retryable error states, and client-side Zod validation.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling & UI:** Tailwind CSS v4, `shadcn/ui`, `lucide-react`, `sonner`
- **Validation:** Zod (matching backend schemas + server error field mapping)
- **Authentication:** `@react-oauth/google` + Express JWT via first-party cookies & `Authorization: Bearer` header

---

## Where We Store the JWT & Why

Because the Next.js frontend (Vercel) and Express API (Render/Vercel) run on **two separate domains**, backend-set cross-site `SameSite=None; Secure` cookies are frequently blocked by Safari ITP and Brave, which breaks hard page reloads on private routes. On the other hand, pure `localStorage` is unreadable in Next.js server proxy/middleware routing, causing protected-route redirect flashes.

Therefore, EventHive stores the Express JWT in a **first-party cookie (`eh_token`, `SameSite=Lax`, `Secure` on HTTPS, `path=/`)** on the Next.js domain:
1. Next.js `src/proxy.ts` reads `eh_token` on the server request to guard `/dashboard/*` and `/checkout/*` immediately on F5 reloads with `?redirect=` preservation.
2. `AuthContext` starts with `isLoading = true` (rendering a dashboard skeleton) while `GET /api/v1/auth/me` confirms the user's live DB role and `isBlocked` status.
3. Every private API call sends `Authorization: Bearer <token>` via `src/lib/api.ts`. XSS exposure is mitigated through React's output escaping, strict Zod validation, and zero `dangerouslySetInnerHTML`.

---

## Key Design Decision & Why

### Two-Layer Auth Hydration + Server-Side Payment Verification
1. **Zero-Flash Hard Reloads:** Splitting route protection into a fast server-side cookie check (`src/proxy.ts`) plus live client hydration (`AuthContext` → `/auth/me`) guarantees F5 reloads on private routes never break, while role changes or admin blocks take effect immediately on the backend.
2. **Never Trusting Client Redirect Flags:** Even after Stripe redirects back to `/checkout/success?session_id=...`, the frontend never assumes payment succeeded — it calls `POST /api/v1/bookings/verify-payment` so the backend verifies the Stripe session directly and decrements `availableSeats` inside an atomic PostgreSQL transaction.

---

## Local Setup & Deployment

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Configure environment variables
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_GOOGLE_CLIENT_ID

# 3. Start development server
npm run dev
```

### Deploying to Vercel
1. Import the `event-ticket-client` repository in Vercel.
2. Add environment variables in **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_API_URL=https://<your-deployed-server>/api/v1`
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID=<your-google-oauth-client-id>`
3. Add your Vercel URL to Google Cloud Console → *Authorized JavaScript origins* and to the backend `CLIENT_URL` allowlist.
