# Plan Karo Admin: Strategic Roadmap

This document outlines the feature delivery plan for the **Plan Karo Admin Panel**, specifically designed for Hall Owners and Super Admins. It follows a multi-phase approach to move from a core foundation to a production-ready management suite.

---

## Phase 1: Secure Cloud Foundation (COMPLETED 🟢)
*Goal: Establish a resilient, free-tier architecture with multi-tenant security.*

- [x] **Framework Setup**: Next.js 15 App Router with Tailwind CSS and Shadcn UI.
- [x] **Database Migration**: Move from Firebase to Supabase (PostgreSQL).
- [x] **Relational Schema**: Design tables for `profiles`, `halls`, `bookings`, `payments`, and `notifications`.
- [x] **Multi-Tenancy (RLS)**: Enforce Row Level Security so Hall Owners only access their own data.
- [x] **Auth SSR**: Implement cookie-based session management using `@supabase/ssr`.
- [x] **Project Linking**: Cloud project created and linked via `.env.local`.

---

## Phase 2: Operational Core (IN PROGRESS 🟡)
*Goal: Implement the primary business logic for managing halls and bookings.*

- [/] **Hall Lifecycle**: Create, update, and manage hall listings with capacity, rent, and facilities.
- [/] **Service Management**: CRUD for "Menu Packages" and "Extra Services" per hall.
- [x] **Booking Review Action**: Allow owners to Approve/Reject bookings (Approved bookings lock the slot).
- [x] **Slot Locking**: Atomic `hall_slots` table to prevent double-bookings on the same date/session.
- [x] **Payment Recording**: Manual recording of deposit payments and updating booking `payment_status`.

---

## Phase 3: Real-Time Operations (PENDING ⚪)
*Goal: Enhance the user experience with immediate updates and better feedback.*

- [ ] **Supabase Real-time**: Listen for new booking requests and update the dashboard UI without page refreshes.
- [ ] **Notification Center**: Fully functional in-app tray for booking alerts and payment confirmations.
- [ ] **Interactive Calendar**: A visual drag-and-drop or grid-based calendar view for viewing month-long occupancy.
- [ ] **Settings Module**: Profile management and hall-specific configuration (e.g., closing dates).

---

## Phase 4: Financial & Audit Intelligence (PENDING ⚪)
*Goal: Provide hall owners with insights into their business performance.*

- [ ] **Dashboard Metrics**: Dynamic calculation of Total Revenue, Pending Deposits, and Occupancy Rate.
- [ ] **Financial Reports**: Monthly and Daily revenue aggregation logic using PostgreSQL views.
- [ ] **Audit Trail**: Tracking when bookings were reviewed and by whom (Super Admin oversight).
- [ ] **User Provisioning**: Super Admin flow to create new Hall Owner accounts and assign halls.

---

## Phase 5: Media & Production (PENDING ⚪)
*Goal: Polish the platform for external users and presentation.*

- [ ] **Supabase Storage**: Migrate from URL-based images to professional image uploads for hall galleries.
- [ ] **PDF Generation**: Generate downloadable PDF receipts/contracts for approved bookings.
- [ ] **Lighthouse Optimization**: Ensure the Admin Panel meets performance and accessibility standards.
- [ ] **Production Deployment**: Final verification and deployment to Vercel.

---

## Project Roles & Permissions
| Role | Permissions |
|------|-------------|
| **Super Admin** | Manage all halls, all users, view global financial reports. |
| **Hall Owner** | Manage own halls, packages, services, and bookings. View own reports. |
