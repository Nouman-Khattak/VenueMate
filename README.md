# Plan Karo Admin Web App

Admin dashboard for wedding hall owners and super admins. The app uses Next.js App Router for the web UI and Supabase for authentication, PostgreSQL database, storage, and real-time updates.

## Included

- Role-aware admin dashboard: `owner`, `super_admin`
- Supabase SSR Auth (Cookie-based session management)
- Protected routes for dashboard, halls, bookings, calendar, reports, notifications, settings, and admin users
- Multi-tenancy via PostgreSQL Row Level Security (RLS)
- Hall management forms for halls, menu packages, and extra services
- Booking review and manual payment actions
- Booking-scoped customer/owner messaging after approved bookings and uploaded payment proof
- Real-time notification system

## Project Structure

- `app/`: Next.js routes, layouts, and server actions
- `components/`: UI building blocks and module views
- `lib/`: Supabase client/server config, data fetching, schemas, and utils
- `types/`: shared TypeScript interfaces
- `supabase_schema.sql`: Database schema to be run in Supabase SQL Editor

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env vars:

```bash
cp .env.example .env.local
```
Update `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

3. Database Setup:
- Run the contents of `supabase_schema.sql` in your Supabase SQL Editor.
- This will create all tables, chat RPCs, profile triggers, realtime chat publication setup, and Multi-tenancy RLS.
- If you want the bundled demo logins (`admin@venuemate.pk` / `owner@venuemate.pk`), also run `tmp/setup_demo_users.sql`.
- Re-running `tmp/setup_demo_users.sql` is the repair step for older demo users that return `500 Database error querying schema` during password login.

4. Start the app:

```bash
npm run dev
```

## Recommended Next Steps

- Add Firebase Storage upload widgets for hall gallery images instead of URL inputs (Migrate to Supabase Storage).
- Add pagination and filter state synced to URL search params.
- Implement real-time subscriptions for the booking list.
- Finalize the reports aggregation logic using PostgreSQL views or functions.

## Task Checklist

- [x] Create Next.js admin scaffold
- [x] Migrate to Supabase (Auth, DB, RLS)
- [x] Add protected admin routes and login flow
- [x] Add hall, booking, calendar, report, notification, and settings screens
- [x] Implement Multi-tenancy at Database level
- [x] Remove all Firebase dependencies and code
- [ ] Connect to a live Supabase project and seed data
- [ ] Replace URL inputs with Supabase Storage upload widgets
