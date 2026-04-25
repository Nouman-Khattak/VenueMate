# VenueMate-web Project Analysis
## Comprehensive Overview of Current State

**Project Root:** `/Users/Haseeb/Documents/GitHub/Hall Management/VenueMate-web`
**Framework:** Next.js 15.0.4 (App Router)
**Language:** TypeScript 5.7.2
**Styling:** Tailwind CSS 3.4.16 + Custom CSS Variables
**Generated:** 2026-04-11

---

## 1. COMPONENT STRUCTURE

### Directory Organization
```
components/
├── admin/
│   └── provision-owner-card.tsx          # Super admin user provisioning
├── auth/
│   └── login-form.tsx                    # Segmented auth form (Admin/Owner)
├── bookings/
│   └── booking-management-view.tsx       # Booking CRUD and status management
├── calendar/
│   ├── booking-drawer.tsx                # Booking details drawer
│   ├── calendar-grid.tsx                 # Month grid renderer
│   ├── calendar-view.tsx                 # Calendar orchestrator
│   └── hall-switcher.tsx                 # Hall selection sidebar
├── dashboard/
│   ├── dashboard-overview.tsx            # KPI cards + charts
│   ├── distribution-chart.tsx            # Pie chart for event types
│   ├── invoice-list.tsx                  # Table of invoices
│   ├── invoice-template.tsx              # Invoice print template
│   └── revenue-chart.tsx                 # Area chart (revenue + bookings)
├── forms/                                # Empty - no reusable form components
├── halls/
│   └── hall-management-view.tsx          # Hall CRUD with capacity/rent
├── layout/
│   ├── app-shell.tsx                     # Main layout wrapper with sidebar
│   └── logout-button.tsx                 # Auth action button
├── menu/
│   └── menu-management-view.tsx          # Menu categories, items, packages
├── notifications/
│   └── notifications-view.tsx            # Notification feed
├── reports/
│   └── reports-view.tsx                  # Daily/monthly analytics
├── shared/
│   ├── logo.tsx                          # Plan Karo branding
│   ├── page-header.tsx                   # Eyebrow + title + description
│   ├── stat-card.tsx                     # KPI card with icon
│   ├── status-badge.tsx                  # Status indicator pill
│   ├── submit-button.tsx                 # Form submit with loading
│   └── theme-toggle.tsx                  # Light/dark mode switch
└── venues/
    └── venue-management-view.tsx         # Venue CRUD with image upload
```

### Component Summary

| Component | Type | Purpose | State |
|-----------|------|---------|-------|
| `AppShell` | Layout | Main wrapper with responsive sidebar | Client + Server |
| `PageHeader` | Shared | Page title section with action slot | Server |
| `StatCard` | Dashboard | Animated KPI display | Client |
| `StatusBadge` | Shared | Color-coded status indicator | Server |
| `SubmitButton` | Shared | Form submit with loading state | Client |
| `LoginForm` | Auth | Segmented admin/owner login | Client |
| `BookingManagementView` | Booking | Expandable booking cards with actions | Client |
| `VenueManagementView` | Venue | Grid of venue cards with edit/delete | Client |
| `HallManagementView` | Hall | Hall configuration and capacity | Client |
| `MenuManagementView` | Menu | Multi-tab menu editor | Client |
| `CalendarView` | Calendar | Month-based hall availability | Client |
| `DashboardOverview` | Dashboard | KPIs + Revenue + Distribution charts | Client |
| `InvoiceList` | Finance | Table of invoices with print actions | Client |

---

## 2. STYLING APPROACH

### Technology Stack
- **Framework:** Tailwind CSS 3.4.16
- **Preprocessor:** PostCSS 8.4.49
- **Custom Variables:** CSS HSL variables in app/globals.css
- **Animations:** Framer Motion 12.38.0

### Global Theme Variables
**Location:** `/app/globals.css`

**Color System (HSL-based):**
```
Light Mode:
--background: 60 9% 98%        (Off-white)
--foreground: 24 9.8% 10%      (Stone 900 - primary text)
--primary: 24 9.8% 10%         (Stone 900)
--secondary: 41 96% 40%        (Gold/Aura)
--accent: 41 96% 96%           (Gold highlight)
--destructive: 0 84.2% 60.2%   (Red)
--muted: 30 5% 92%             (Light gray)
--border: 24 10% 85%           (Light border)

Dark Mode:
--background: 24 9.8% 5%       (Stone 950)
--foreground: 60 9% 98%        (Off-white)
--primary: 60 9% 98%           (Inverted)
--secondary: 41 96% 45%        (Brighter gold)
```

### Tailwind Configuration
**Location:** `/tailwind.config.ts`

**Extended Theme:**
- **Fonts:** Jost (sans), Fira Code (mono), Bodoni (serif display)
- **Border Radius:** `lg: var(--radius)` = 1.5rem
- **Custom Shadows:**
  - `shadow-soft`: `0 18px 45px rgba(28, 25, 23, 0.08)`
  - `shadow-elegant`: `0 8px 30px rgba(0, 0, 0, 0.06)`
  - `shadow-gold`: `0 10px 30px rgba(202, 138, 4, 0.15)`

### Utility Classes
**Location:** `/app/globals.css` (layer utilities)

```css
.glass-panel     /* bg-card/60 backdrop-blur-2xl + border */
.glass-card      /* bg-card/40 backdrop-blur-xl + hover effect */
```

### Styling Patterns Observed

1. **Rounded Components:** All major components use `rounded-[2.5rem]` (40px)
2. **Glass Morphism:** Frequent use of `backdrop-blur-*` with semi-transparent backgrounds
3. **Border Strategy:** Subtle `border-border/30` to `border-border/50` for hierarchy
4. **Shadow Hierarchy:** 
   - Cards: `shadow-elegant` or `shadow-sm`
   - Elevated: `shadow-2xl`
   - Soft: `shadow-soft`
5. **Spacing:** Consistent use of gap-6, gap-8, p-6, p-8 for rhythm
6. **Text Styling:** Bold uppercase tracking for labels; bodoni-italic for headings
7. **Color Accents:** Secondary (gold) for active states, emerald for positive, amber/rose for alerts

---

## 3. LAYOUT SYSTEM & APPSHELL

### AppShell Architecture
**Location:** `/components/layout/app-shell.tsx`

#### Structure
```
AppShell (Client Component)
├── Mobile Header (sticky top-4)
│   ├── Logo
│   └── Menu Button
├── Mobile Navigation Drawer (AnimatePresence)
│   └── SidebarContent
├── Desktop Sidebar (sticky top-0, h-screen)
│   └── SidebarContent
├── Main Content Area
│   ├── Top Header (status + theme toggle)
│   └── Page Children
```

#### Key Features
- **Responsive:** Hidden sidebar on mobile, visible on `lg:` breakpoint
- **Mobile Drawer:** Full-height slide-in from left with backdrop
- **Sticky Positioning:** Sidebar sticky to viewport top
- **Role-Based Navigation:** Filters nav items by user.role
- **Auto-close Drawer:** Closes on pathname change

### Navigation Structure
**Location:** `/lib/constants/navigation.ts`

```typescript
navigation: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", roles: ["owner", "super_admin"], icon: LayoutDashboard },
  { href: "/venues", label: "Venues", roles: ["owner", "super_admin"], icon: Building2 },
  { href: "/halls", label: "Halls", roles: ["owner", "super_admin"], icon: Building2 },
  { href: "/bookings", label: "Bookings", roles: ["owner", "super_admin"], icon: CalendarDays },
  { href: "/invoices", label: "Invoices", roles: ["owner", "super_admin"], icon: Receipt },
  { href: "/calendar", label: "Calendar", roles: ["owner", "super_admin"], icon: CalendarDays },
  { href: "/reports", label: "Reports", roles: ["owner", "super_admin"], icon: ChartColumnBig },
  { href: "/notifications", label: "Notifications", roles: ["owner", "super_admin"], icon: Bell },
  { href: "/menu", label: "Menu Management", roles: ["owner", "super_admin"], icon: Utensils },
  { href: "/settings", label: "Settings", roles: ["owner", "super_admin"], icon: Settings },
  { href: "/admin/users", label: "Admin Users", roles: ["super_admin"], icon: Users },
]
```

#### Sidebar Content
- **User Profile Section:** Avatar + name + role badge
- **Navigation Links:** Smooth pill background animation (layoutId="nav-pill")
- **Active State:** Secondary color background + scale effect
- **Hover State:** Icon and text scale up, gold color appears

### Main Content Layout
- **Header:** Always-visible top bar with:
  - Elite System Active badge
  - "Management Suite" title
  - Theme toggle
  - Cloud Sync status indicator
  - Notification bell with pulse
- **Children Container:** Flex-1 with fade-in animation
- **Responsive:** p-4 on mobile, p-6 on desktop

---

## 4. PAGE ROUTES & CONTENT

### Route Map

#### Authentication Routes (Route Group: `(auth)`)
- **`/login`** → `app/(auth)/login/page.tsx`
  - Renders: `<LoginForm />` with next path support
  - Role selection: Segmented control (Super Admin / Hall Owner)
  - Email/password fields with mock defaults
  - Two-column layout on desktop, stacked on mobile
  - Error display with database sync handling

#### Dashboard Routes (Route Group: `(dashboard)`)
**Auth Required:** `requireAdminUser()` - redirects to login if unauthorized

1. **`/dashboard`** → `app/(dashboard)/dashboard/page.tsx`
   - Renders: `<DashboardOverview />`
   - Content:
     - 4x KPI stat cards (volume, queue, revenue, scale)
     - Revenue & booking trend chart (recharts area chart)
     - Event distribution pie chart
     - Top pending notifications
     - Recent invoices summary

2. **`/venues`** → `app/(dashboard)/venues/page.tsx`
   - Renders: `<VenueManagementView />`
   - Content:
     - Grid of venue cards with cover images
     - Venue details: name, city, address
     - Create/edit venue form (name, city, address, description, image)
     - Status badge (active/inactive/archived)
     - Edit button on each card
     - Associated menu packages and extra services display

3. **`/halls`** → `app/(dashboard)/halls/page.tsx`
   - Renders: `<HallManagementView />`
   - Content:
     - List of halls with venue association
     - Hall details: name, capacity, daily rent, status
     - Create/edit hall form
     - Filter/sort by venue
     - Status management

4. **`/bookings`** → `app/(dashboard)/bookings/page.tsx`
   - Renders: `<BookingManagementView />`
   - Content:
     - Expandable booking cards
     - Customer details, booking reference, dates
     - Event specs grid (date, guests, total price, deposit)
     - Menu selection display
     - Payment history table
     - Action buttons: Review, Approve, Reject, Record Payment
     - Manual payment recording with verification

5. **`/calendar`** → `app/(dashboard)/calendar/page.tsx`
   - Renders: `<CalendarView />`
   - Content:
     - Month calendar grid
     - Hall switcher sidebar
     - Month navigation (prev/today/next)
     - Booking display by date
     - Lunch/dinner slot indicators
     - Booking detail drawer on click
     - Green theme (contrast with main gold/stone)

6. **`/invoices`** → `app/(dashboard)/invoices/page.tsx`
   - Renders: `<InvoiceList />`
   - Content:
     - Summary stats (Total, Pending, Settled)
     - Table view with columns:
       - Reference number with icon
       - Customer name + event type
       - Issued date
       - Amount
       - Status badge
       - Actions (view, print)
     - Print button links to `/invoices/[id]?print=true`
     - View button links to `/invoices/[id]`

7. **`/invoices/[id]`** → `app/(dashboard)/invoices/[id]/page.tsx`
   - Renders: Invoice detail or print template
   - Content:
     - Invoice header (number, dates, status)
     - Customer and booking details
     - Line items (hall rent, menu per head, extra services)
     - Total calculation
     - Print trigger component
     - Download/print UI

8. **`/menu`** → `app/(dashboard)/menu/page.tsx`
   - Renders: `<MenuManagementView />`
   - Supports query param: `?venueId=...`
   - Content:
     - Venue selector dropdown
     - Tabs or sections:
       - Categories (create/edit/delete)
       - Menu items (create/edit/delete)
       - Packages (create/edit/delete with slots)
     - Form interfaces for each

9. **`/reports`** → `app/(dashboard)/reports/page.tsx`
   - Renders: `<ReportsView />`
   - Content:
     - Daily activity report
     - Monthly revenue report
     - Utilization metrics
     - Downloadable/exportable data

10. **`/notifications`** → `app/(dashboard)/notifications/page.tsx`
    - Renders: `<NotificationsView />`
    - Content:
      - Notification list/feed
      - Types: booking approvals, payments, reminders
      - Mark as read/delete actions
      - Filter by type

11. **`/settings`** → `app/(dashboard)/settings/page.tsx`
    - Renders: Static settings UI
    - Content:
      - Profile section (name, email, role)
      - Notification preferences toggles
      - Theme settings (handled by button in header)
      - Account status

12. **`/admin/users`** → `app/(dashboard)/admin/users/page.tsx`
    - **Access:** Super admin only (role check)
    - Renders: `<ProvisionOwnerCard />` + user list
    - Content:
      - Provision new owner card (form)
      - List of admin users with:
        - Name, email
        - Role (owner/super_admin)
        - Active status
        - Hall count (if owner)

#### Root Routes
- **`/`** → `app/page.tsx` - Redirect or landing (not detailed in analysis)

---

## 5. FORM IMPLEMENTATIONS

### Form Pattern Overview
Forms use **React Server Actions** (from `lib/actions/`) with `useActionState` hook.

### Login Form
**Location:** `/components/auth/login-form.tsx`

```typescript
// Features:
- Segmented control for role selection (Super Admin / Hall Owner)
- Email input with icon
- Password input with "Forgot?" link
- Animated shimmer effect on submit button
- Error display with animation
- Loading state with spinner
- Post-auth role verification against database
- Decorative background gradients
```

**Structure:**
```html
<div> Login Container
  ├── Decorative background blurs
  ├── Left side: Branding + value props
  └── Right side: Auth form
      ├── Heading
      ├── Segmented role selector
      ├── Form
      │   ├── Email group
      │   ├── Password group
      │   ├── Error message (AnimatePresence)
      │   └── Submit button
      └── Footer: Security badge
```

### Venue Management Form
**Location:** `/components/venues/venue-management-view.tsx`

```typescript
// Features:
- Create/Edit toggle with useActionState
- Image upload with preview
- Fields: name, city, address, description
- Cover image picker with file input
- Form reset after success
- Venue grid display with edit buttons
- Drawer or modal for form (context-dependent)
```

**State Management:**
```typescript
const [preview, setPreview] = useState<string | null>(null);
const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
const [state, formAction] = useActionState(
  editingVenue ? updateVenueAction : createVenueAction,
  null
);
```

### Hall Management Form
**Pattern:** Similar to Venue but with fields:
- Hall name
- Parent venue selection
- Capacity (number)
- Daily rent (currency)

### Menu Management Form
**Location:** `/components/menu/menu-management-view.tsx`

**Three-part interface:**
1. **Categories Tab** - Add/edit/delete menu categories
2. **Items Tab** - Add menu items with category, description, image
3. **Packages Tab** - Create packages with per-head pricing and slot selections

### Booking Review Form
**Pattern:** Action buttons rather than text form
- Approve/Reject with optional reason
- Record manual payment (amount, date, notes)
- Verify payment submission
- Create invoice

### Admin User Provision Form
**Location:** `/components/admin/provision-owner-card.tsx`

**Fields:**
- Owner email
- Full name
- Phone number
- Submit button

### Common Form Patterns

1. **Input Styling:**
   ```css
   .input
     rounded-2xl
     border border-border/50
     bg-background/50
     px-5 py-4
     focus:border-primary/50
     focus:bg-background
     focus:ring-[6px] focus:ring-primary/5
   ```

2. **Label Pattern:**
   ```html
   <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em]">
     <Icon /> Label Text
   </span>
   ```

3. **Error Messages:**
   - AnimatePresence with motion.div
   - Rounded border, destructive color, animated pulse dot
   - Optional secondary tech message

4. **Submit Button:**
   - SubmitButton component with loading spinner
   - Animated shimmer on hover
   - Scale effects (hover: 1.01, active: 0.98)

---

## 6. TABLE & LIST IMPLEMENTATIONS

### Invoice List Table
**Location:** `/components/dashboard/invoice-list.tsx`

```html
<table>
  <thead>
    <tr> Reference | Customer | Issued Date | Amount | Status | Actions </tr>
  </thead>
  <tbody>
    <tr> (motion animated)
      <td> Receipt icon + number </td>
      <td> Customer name + event type </td>
      <td> Formatted date </td>
      <td> Formatted currency </td>
      <td> Status badge </td>
      <td> View + Print buttons </td>
    </tr>
  </tbody>
</table>
```

**Features:**
- Horizontal scroll on mobile
- Motion animation on each row with stagger
- Hover state: bg-muted/30
- Custom icons for reference and date
- Action buttons with hover effects
- Empty state with icon and message

### Booking Cards (Not Table)
**Location:** `/components/bookings/booking-management-view.tsx`

**Pattern:** Expandable card grid with nested sections
```html
<article> Booking Card
  ├── Header: Customer name + badges
  ├── Specs Grid (4 columns)
  │   ├── Calendar + date
  │   ├── Users + guest count
  │   ├── Wallet + price
  │   └── History + deposit
  ├── Menu Section
  ├── Payment History Table
  │   └── Rows of payments with status
  └── Action Buttons
      ├── Review
      ├── Record Manual Payment
      ├── Verify Payment
      └── Create Invoice
</article>
```

### Venue Cards Grid
**Location:** `/components/venues/venue-management-view.tsx`

**Pattern:** Responsive card grid with image overlay
```html
<article> Venue Card
  ├── Background Image (with gradient overlay + hover scale)
  ├── Badge Container: Edit button + Status badge
  ├── Overlay Text: Venue name + location
  ├── Body Section
  │   ├── Description
  │   ├── Associated packages
  │   ├── Extra services
  │   └── Action buttons
</article>
```

**Grid:** `md:grid-cols-2 2xl:grid-cols-3`

### Admin Users List
**Location:** `/app/(dashboard)/admin/users/page.tsx`

**Pattern:** Simple card grid with badges
```html
<article> Admin User Card
  ├── Name + email
  ├── Hall count (if owner)
  ├── Status badge
  └── Role badge
</article>
```

### List/Table Styling Patterns

1. **Table Container:**
   ```css
   rounded-[2.5rem]
   border border-border/30
   bg-card/40
   lg:glass-panel
   ring-1 ring-white/10
   ```

2. **Table Head:**
   ```css
   bg-muted/20
   text-[10px] font-bold uppercase tracking-[0.3em]
   border-b border-border/40
   ```

3. **Table Rows:**
   ```css
   border-b divide-y divide-border/20
   hover:bg-muted/30
   transition-colors
   ```

4. **Row Cell Spacing:**
   ```css
   px-8 py-5
   ```

5. **Empty State:**
   ```html
   <div className="flex min-h-[400px] items-center justify-center">
     <icon /> + heading + description
   </div>
   ```

---

## 7. NAVIGATION STRUCTURE

### Primary Navigation
**Sidebar Navigation Items:**
Defined in `/lib/constants/navigation.ts` with role-based filtering

**Roles:**
- `owner` - Hall owner (sees venues, halls, bookings, calendar, menu, invoices, reports, notifications, settings)
- `super_admin` - Platform admin (sees all + admin users)

### Secondary Navigation
- **Breadcrumbs:** Not implemented; each page has PageHeader component
- **Tabs:** Used in Menu Management page
- **Dropdowns:** Venue selector in Menu page
- **Pagination:** Not observed in current implementation

### Active Link Indicator
**Implementation:** `/components/layout/app-shell.tsx`

```typescript
const isActive = pathname === item.href;

{isActive && (
  <motion.div
    layoutId="nav-pill"
    className="absolute inset-0 z-0 rounded-2xl bg-secondary shadow-lg shadow-secondary/20"
  />
)}
```

- Uses Framer Motion layoutId for smooth animation
- Secondary color (gold) background
- Z-stacking keeps text above background

### Mobile Navigation
- Hamburger menu in top header
- Slide-in drawer from left
- Closes on route change
- Same links as desktop

### Header Navigation
- Theme toggle (top right)
- Notification bell (with pulse indicator)
- Cloud Sync status badge
- Not a traditional navbar

---

## 8. THEME & DESIGN SYSTEM

### Design System Documentation
**Location:** `/design-system/venuemate-elite/MASTER.md`

**Project:** Plan Karo Elite (Micro SaaS)

### Color Palette (Design System)
| Role | Hex | Usage |
|------|-----|-------|
| Primary | #7C3AED | Buttons, highlights (Purple) |
| Secondary | #A78BFA | Interactive states |
| CTA/Accent | #F97316 | Call-to-action (Orange) |
| Background | #FAF5FF | Page background |
| Text | #4C1D95 | Primary text |

**Note:** Current implementation uses Stone + Gold palette, not design system colors

### Typography (Design System)
- **Font:** Plus Jakarta Sans (all weights 300-700)
- **Mood:** Friendly, modern, SaaS, clean, approachable

### Current Implementation Typography
- **Heading Font:** Bodoni Moda (serif, italic for accents)
- **Body Font:** Jost (sans-serif, geometric)
- **Code Font:** Fira Code (monospace)

### Spacing System (Design System)
```
--space-xs: 4px
--space-sm: 8px
--space-md: 16px
--space-lg: 24px
--space-xl: 32px
--space-2xl: 48px
--space-3xl: 64px
```

### Shadow System (Design System)
```
--shadow-sm: 0 1px 2px rgba(0,0,0,0.05)
--shadow-md: 0 4px 6px rgba(0,0,0,0.1)
--shadow-lg: 0 10px 15px rgba(0,0,0,0.1)
--shadow-xl: 0 20px 25px rgba(0,0,0,0.15)
```

### Implementation Shadows
```
shadow-soft: 0 18px 45px rgba(28, 25, 23, 0.08)
shadow-elegant: 0 8px 30px rgba(0, 0, 0, 0.06)
shadow-gold: 0 10px 30px rgba(202, 138, 4, 0.15)
```

### Visual Style
**Design System Spec:** Flat Design
- No gradients or shadows (according to spec)
- Minimalist, bold colors, clean lines
- Typography-focused

**Current Implementation:** Modern Glass Morphism
- Heavy use of backdrop-blur
- Multi-layered shadow system
- Gradient overlays on images
- Rounded corners everywhere (1.5rem default)
- Animation-rich with Framer Motion

### Component Specs (Design System)

#### Buttons
- Primary: Orange (#F97316), 12px padding, 8px border-radius
- Secondary: Transparent, purple border, purple text
- Hover: Opacity shift + translateY

#### Cards
- Purple background (#FAF5FF)
- 12px border-radius
- Shadow-md default, shadow-lg on hover
- TranslateY(-2px) on hover

#### Inputs
- 12px padding, 16px horizontal
- 1px gray border
- Focus: Purple border + ring
- 8px border-radius

### Dark Mode Implementation
**Approach:** Class-based toggle

```typescript
// app/root
<html className={theme === 'dark' ? 'dark' : ''}>

// CSS variables auto-switch in .dark class
.dark {
  --background: 24 9.8% 5%;
  --foreground: 60 9% 98%;
  // ... etc
}
```

### Theme Toggle Component
**Location:** `/components/shared/theme-toggle.tsx`

- Button in top header
- AnimatePresence for Sun/Moon icons
- Scale + rotate animations on switch
- Saves to localStorage
- Applies class to document.documentElement

### Design Tokens Used
```
Primary: stone-900 (dark text), stone-950 (dark mode background)
Secondary: gold/amber (41° hue, 96% saturation, 40% lightness)
Accent: gold highlights (41° hue, 96% saturation, 96% lightness)
Success: emerald-500
Alert: amber-500
Error: rose-500
Neutral: slate-500
```

### Responsive Breakpoints
Default Tailwind breakpoints used:
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

### Animation System
**Library:** Framer Motion 12.38.0

**Common Patterns:**
1. **Container Stagger:**
   ```typescript
   const container = {
     hidden: { opacity: 0 },
     show: { opacity: 1, transition: { staggerChildren: 0.1 } }
   };
   ```

2. **Item Slide-Up:**
   ```typescript
   const item = { hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1 } };
   ```

3. **Layout Animation:**
   ```typescript
   <motion.div layout animate={{ x: 0 }} layoutId="nav-pill" />
   ```

4. **Exit Animation:**
   ```typescript
   <AnimatePresence mode="wait">
     {showComponent && <Component exit={{ opacity: 0 }} />}
   </AnimatePresence>
   ```

5. **Hover Effects:**
   ```typescript
   <motion.div whileHover={{ y: -4, scale: 1.01 }} />
   ```

### Accessibility Considerations (from Design System)
- `cursor-pointer` on clickable elements
- Minimum 4.5:1 contrast ratio
- Visible focus states for keyboard navigation
- `prefers-reduced-motion` support recommended
- Semantic HTML structure

---

## 9. KEY UTILITIES & HELPERS

### Utility Files

#### `/lib/utils/cn.ts`
- Class name merger (likely clsx wrapper)

#### `/lib/utils/format.ts`
- `formatCurrency()` - Converts numbers to PKR format
- `formatDate()` - Converts ISO dates to readable format

#### `/lib/utils/dashboard-data.ts`
- `transformDashboardData()` - Converts bookings/payments to chart data
- Returns: `{ timeSeries: ChartDataPoint[], distribution: DistributionData[] }`

### Action Files

#### `/lib/actions/admin.ts`
- `createVenueAction()` - Server action for venue creation
- `updateVenueAction()` - Server action for venue updates
- `createHallAction()` - Hall creation
- `createMenuPackageAction()` - Package creation
- `createExtraServiceAction()` - Extra service creation
- `reviewBookingAction()` - Booking approval/rejection
- `recordManualPaymentAction()` - Record payments
- `verifyPaymentSubmissionAction()` - Verify unconfirmed payments
- `createAdminUserAction()` - Provision new admin (super admin only)

#### `/lib/actions/invoices.ts`
- `createInvoiceAction()` - Generate invoice from booking

### Data Access Layer

#### `/lib/supabase/data.ts`
Functions for fetching data:
- `getVenues(user)` - Filtered by ownership
- `getHalls(user)`
- `getBookings(user)`
- `getPayments(user)`
- `getInvoices(user)`
- `getNotifications(user)`
- `getReports(user)`
- `getDashboardMetrics(user)` - KPI aggregations
- `getMenuPackages(user)`
- `getExtraServices(user)`
- `getAdminUsers()` - Super admin only
- `getHallMenuData(venueId)` - Categories, items, packages for a venue

### Auth Helpers

#### `/lib/auth/session.ts`
- `requireAdminUser()` - Middleware that redirects if not authenticated
- Returns: `AdminUser` object or throws

#### `/lib/supabase/client.ts` & `server.ts`
- Supabase client initialization for browser and server

#### `/lib/supabase/middleware.ts`
- Auth middleware for protecting routes

---

## 10. TYPE DEFINITIONS

**Location:** `/types/index.ts`

### Enums
```typescript
type AdminRole = "owner" | "super_admin"
type BookingStatus = "pending" | "approved" | "rejected" | "cancelled" | "completed"
type PaymentStatus = "pending" | "paid" | "failed" | "refunded" | "pending_verification" | "verified" | "rejected"
type EventSlot = "lunch" | "dinner"
type EventType = "nikah" | "mehndi" | "barat" | "valima" | "birthday" | "corporate"
type InvoiceStatus = "draft" | "issued" | "paid" | "void"
```

### Core Entities
```typescript
interface AdminUser {
  id, email, fullName, role, phoneNumber?, isActive, createdAt
}

interface Venue {
  id, ownerId, name, city, address, description, coverImage, gallery[], status, createdAt
}

interface Hall {
  id, venueId, name, capacity, hallRent, status, createdAt
}

interface Booking {
  id, hallId, userId, customerName, customerPhone, eventType, date, slot, guestCount,
  menuPackageId, menuPackage?, items[], extraServiceIds[], totalPrice, depositAmount,
  status, paymentStatus, reviewReason?, reviewedAt?, createdAt
}

interface Payment {
  id, bookingId, amount, method, status, submissionDate, verifiedDate, notes, createdAt
}

interface Invoice {
  id, bookingId, invoiceNumber, issueDate, dueDate, status, totalAmount, createdAt, updatedAt, booking?
}

interface MenuPackage {
  id, venueId, name, pricePerHead, items?[], createdAt, slots?[]
}

interface MenuItem {
  id, venueId, categoryId, name, description?, imageUrl?, createdAt, category?
}

interface MenuCategory {
  id, name
}

interface ExtraService {
  id, venueId, name, price, pricingModel: "flat" | "per_guest"
}

interface HallSlot {
  id, hallId, date, slot: EventSlot, bookingId, status: "locked" | "released"
}
```

---

## SUMMARY TABLE

| Aspect | Technology/Approach | Details |
|--------|---------------------|---------|
| **Framework** | Next.js 15 (App Router) | Server components by default |
| **Language** | TypeScript 5.7 | Strict mode enabled |
| **Styling** | Tailwind CSS 3.4 | HSL variables, glass morphism |
| **Animation** | Framer Motion 12.38 | Stagger, layout, exit animations |
| **Icons** | Lucide React | Consistent icon set |
| **Charts** | Recharts 2.13 | Area and pie charts |
| **Forms** | React Server Actions | useActionState hook |
| **Data** | Supabase | PostgreSQL backend |
| **Layout** | App Shell pattern | Responsive sidebar + header |
| **Auth** | Supabase Auth | Session-based with role checks |
| **State** | React hooks | useState, useActionState |
| **Validation** | Zod schemas | Type-safe validation |

---

## CURRENT STATE ASSESSMENT

✅ **Strengths:**
- Consistent design language across all pages
- Strong type safety with TypeScript
- Responsive mobile-first approach
- Smooth animations and micro-interactions
- Clear separation of concerns (components, actions, utils)
- Role-based access control implemented
- Server-side data fetching with proper auth checks

⚠️ **Areas for Enhancement:**
- Empty `/components/forms/` directory (could extract form patterns)
- Design system documentation not fully aligned with implementation
- No reusable form builder/components
- Calendar view uses inline styles instead of Tailwind
- Some color inconsistencies (stone+gold vs design system purple+orange)
- Settings page is minimal (checkbox form incomplete)

