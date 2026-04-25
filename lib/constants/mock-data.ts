import type {
  AdminRole,
  AdminUser,
  Booking,
  DailyReport,
  DashboardMetrics,
  ExtraService,
  Hall,
  MenuPackage,
  MonthlyReport,
  NotificationItem,
  Payment,
  Venue
} from "@/types";
import { ADMIN_ROLES } from "@/types";

export const demoAdminUser: AdminUser = {
  id: "demo-super-admin",
  email: "admin@venuemate.pk",
  fullName: "Plan Karo Admin",
  role: ADMIN_ROLES.SUPER_ADMIN,
  isActive: true,
  subscriptionStatus: "active",
  subscriptionExpiresAt: null,
  subscriptionPlanId: null,
  hasOperationalAccess: true,
  createdAt: "2026-04-01T10:00:00.000Z"
};

export const demoVenues: Venue[] = [
  {
    id: "venue-1",
    ownerId: "owner-1",
    name: "Pearl Grand Marquee & Garden",
    city: "Lahore",
    address: "Main Boulevard, Gulberg III",
    description: "Our flagship location specializing in grand weddings and corporate events.",
    coverImage: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    status: "active",
    createdAt: "2026-03-20T08:00:00.000Z"
  }
];


export const demoHalls: Hall[] = [
  {
    id: "hall-1",
    venueId: "venue-1",
    name: "Pearl Grand Marquee",
    capacity: 600,
    status: "active",
    hallRent: 350000,
    createdAt: "2026-03-20T08:00:00.000Z"
  },
  {
    id: "hall-2",
    venueId: "venue-1",
    name: "Royal Orchid Hall",
    capacity: 450,
    status: "active",
    hallRent: 250000,
    createdAt: "2026-03-22T08:00:00.000Z"
  }
];

export const demoMenuPackages: MenuPackage[] = [
  {
    id: "menu-1",
    venueId: "venue-1",
    name: "Royal Menu",
    pricePerHead: 3200,
    items: ["Chicken Biryani", "Mutton Qorma", "Kheer", "Soft Drinks"],
    createdAt: "2026-03-20T08:00:00.000Z"
  },
  {
    id: "menu-2",
    venueId: "venue-1",
    name: "Premium Menu",
    pricePerHead: 2500,
    items: ["Chicken Karahi", "Pulao", "Dessert", "Drinks"],
    createdAt: "2026-03-21T08:00:00.000Z"
  }
];

export const demoExtraServices: ExtraService[] = [
  { id: "service-1", venueId: "venue-1", name: "Photography", price: 85000, pricingModel: "flat" },
  { id: "service-2", venueId: "venue-1", name: "Security Staff", price: 250, pricingModel: "per_guest" }
];

export const demoBookings: Booking[] = [
  {
    id: "booking-1",
    hallId: "hall-1",
    userId: "customer-1",
    customerName: "Ahmed Raza",
    customerPhone: "+92 300 1234567",
    eventType: "barat",
    date: "2026-04-15",
    slot: "dinner",
    guestCount: 400,
    menuPackageId: "menu-1",
    extraServiceIds: ["service-1"],
    totalPrice: 1715000,
    depositAmount: 300000,
    status: "pending",
    paymentStatus: "pending",
    createdAt: "2026-04-05T11:30:00.000Z"
  },
  {
    id: "booking-2",
    hallId: "hall-2",
    userId: "customer-2",
    customerName: "Sara Khan",
    customerPhone: "+92 333 7654321",
    eventType: "nikah",
    date: "2026-04-18",
    slot: "lunch",
    guestCount: 250,
    menuPackageId: "menu-2",
    extraServiceIds: [],
    totalPrice: 875000,
    depositAmount: 200000,
    status: "approved",
    paymentStatus: "paid",
    createdAt: "2026-04-03T09:00:00.000Z"
  }
];

export const demoPayments: Payment[] = [
  {
    id: "payment-1",
    bookingId: "booking-2",
    amount: 200000,
    method: "manual",
    status: "paid",
    reference: "CASH-2026-001",
    createdAt: "2026-04-04T10:15:00.000Z"
  }
];

export const demoNotifications: NotificationItem[] = [
  {
    id: "notification-1",
    userId: "demo-super-admin",
    title: "New booking request",
    body: "Ahmed Raza requested Pearl Grand Marquee for 15 Apr dinner.",
    type: "booking",
    read: false,
    createdAt: "2026-04-05T11:31:00.000Z"
  },
  {
    id: "notification-2",
    userId: "demo-super-admin",
    title: "Deposit received",
    body: "Sara Khan's deposit has been recorded manually.",
    type: "payment",
    read: true,
    createdAt: "2026-04-04T10:20:00.000Z"
  }
];

export const demoDailyReports: DailyReport[] = [
  {
    id: "report-day-1",
    hallId: "hall-1",
    date: "2026-04-05",
    bookingsCount: 3,
    revenue: 420000,
    utilizationRate: 50
  },
  {
    id: "report-day-2",
    hallId: "hall-2",
    date: "2026-04-06",
    bookingsCount: 2,
    revenue: 275000,
    utilizationRate: 25
  }
];

export const demoMonthlyReports: MonthlyReport[] = [
  {
    id: "report-month-1",
    hallId: "hall-1",
    month: "2026-04",
    bookingsCount: 12,
    revenue: 3900000,
    utilizationRate: 78
  },
  {
    id: "report-month-2",
    hallId: "hall-2",
    month: "2026-04",
    bookingsCount: 8,
    revenue: 2150000,
    utilizationRate: 64
  }
];

export const demoDashboardMetrics: DashboardMetrics = {
  totalBookings: demoBookings.length,
  pendingRequests: demoBookings.filter((booking) => booking.status === "pending").length,
  confirmedRevenue: demoPayments
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + payment.amount, 0),
  occupancyRate: 71,
  totalVenues: 1,
  totalHalls: 2
};
