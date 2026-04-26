export const ADMIN_ROLES = {
  OWNER: "owner",
  SUPER_ADMIN: "super_admin"
} as const;

export type AdminRole = (typeof ADMIN_ROLES)[keyof typeof ADMIN_ROLES];
export type OwnerAccountOnboardingState = "account_ready" | "venue_pending" | "portfolio_ready";
export type SubscriptionStatus = "inactive" | "pending" | "active" | "expired";
export type SubscriptionSubmissionStatus = "pending" | "approved" | "rejected";
export type SubscriptionPaymentMethod = "easypaisa" | "jazzcash" | "bank_transfer";
export type BookingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "completed";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded" | "pending_verification" | "verified" | "rejected";
export type NotificationType = "booking" | "payment" | "reminder" | "system" | "chat";
export type EventSlot = "lunch" | "dinner";
export type EventType =
  | "nikah"
  | "mehndi"
  | "barat"
  | "valima"
  | "birthday"
  | "corporate";

export type InvoiceStatus = "draft" | "issued" | "paid" | "void";

export interface Invoice {
  id: string;
  bookingId: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  booking?: Booking;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  phoneNumber?: string;
  businessName?: string;
  businessAddress?: string;
  city?: string;
  companyRegistration?: string;
  isActive: boolean;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt?: string | null;
  subscriptionPlanId?: string | null;
  hasOperationalAccess: boolean;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  amount: number;
  currency: string;
  billingIntervalMonths: number;
  isActive: boolean;
  easypaisaInstructions?: string | null;
  jazzcashInstructions?: string | null;
  bankTransferInstructions?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPaymentSubmission {
  id: string;
  ownerId: string;
  ownerName?: string;
  ownerEmail?: string;
  planId: string;
  planName?: string;
  amount: number;
  paymentMethod: SubscriptionPaymentMethod;
  transactionId: string;
  receiptPath: string;
  receiptUrl?: string | null;
  note?: string | null;
  status: SubscriptionSubmissionStatus;
  rejectionReason?: string | null;
  reviewedBy?: string | null;
  reviewedByName?: string | null;
  reviewedAt?: string | null;
  effectivePeriodStart?: string | null;
  effectivePeriodEnd?: string | null;
  createdAt: string;
}

export interface OwnerSubscriptionSummary {
  status: SubscriptionStatus;
  expiresAt?: string | null;
  plan?: SubscriptionPlan | null;
  hasPendingSubmission: boolean;
  latestSubmission?: SubscriptionPaymentSubmission | null;
  submissions: SubscriptionPaymentSubmission[];
}

export interface Venue {
  id: string;
  ownerId: string;
  name: string;
  city: string;
  address: string;
  description: string;
  coverImage: string;
  gallery: string[];
  status: "active" | "inactive" | "archived";
  createdAt: string;
}

export interface Hall {
  id: string;
  venueId: string;
  name: string;
  capacity: number;
  hallRent: number;
  status: "active" | "inactive" | "archived";
  createdAt: string;
}

export interface MenuCategory {
  id: string;
  name: string;
}

export interface MenuItem {
  id: string;
  venueId: string;
  categoryId: string;
  name: string;
  description?: string;
  imageUrl?: string;
  createdAt: string;
  category?: MenuCategory;
}

export interface PackageSlot {
  id: string;
  packageId: string;
  categoryId: string;
  quantity: number;
  category?: MenuCategory;
}

export interface MenuPackage {
  id: string;
  venueId: string;
  name: string;
  pricePerHead: number;
  items?: string[];
  createdAt: string;
  slots?: PackageSlot[];
}

export interface DecorPackage {
  id: string;
  venueId: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  themeType?: string;
  suitableEventType?: string;
  basePrice: number;
  coverImageUrl?: string;
  shortDescription?: string;
  status: "active" | "inactive";
  galleryImages: string[];
  items: DecorPackageItem[];
  addons: DecorPackageAddon[];
  customizationOptions: DecorCustomizationOption[];
  createdAt: string;
}

export interface DecorItem {
  id: string;
  venueId: string;
  name: string;
  category: string;
  description?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface DecorPackageItem {
  id: string;
  packageId: string;
  itemId: string;
  displayOrder: number;
  includedNote?: string;
  item: DecorItem;
}

export interface DecorAddon {
  id: string;
  venueId: string;
  name: string;
  category: string;
  description?: string;
  extraPrice: number;
  imageUrl?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface DecorPackageAddon {
  id: string;
  packageId: string;
  addonId: string;
  displayOrder: number;
  addon: DecorAddon;
}

export type DecorCustomizationOptionType = "select" | "radio" | "text";

export interface DecorCustomizationValue {
  id: string;
  optionId: string;
  valueLabel: string;
  priceDelta: number;
  displayOrder: number;
  isActive: boolean;
}

export interface DecorCustomizationOption {
  id: string;
  packageId: string;
  optionName: string;
  optionType: DecorCustomizationOptionType;
  isRequired: boolean;
  displayOrder: number;
  values: DecorCustomizationValue[];
}

export interface BookingDecorAddon {
  id: string;
  addonName: string;
  category?: string;
  price: number;
}

export interface BookingDecorCustomization {
  id: string;
  optionName: string;
  selectedValue: string;
  priceDelta: number;
}

export interface BookingDecorSelection {
  id: string;
  bookingId: string;
  decorPackageId?: string;
  packageName: string;
  basePrice: number;
  addonsTotal: number;
  customizationTotal: number;
  finalDecorTotal: number;
  addons: BookingDecorAddon[];
  customizations: BookingDecorCustomization[];
}

export interface ExtraService {
  id: string;
  venueId: string;
  name: string;
  price: number;
  pricingModel: "flat" | "per_guest";
}

export interface BookingMenuSelection {
  id: string;
  bookingId: string;
  menuItemId: string;
  menuItem?: MenuItem;
}

export interface Booking {
  id: string;
  hallId: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  eventType: EventType;
  date: string;
  slot: EventSlot;
  guestCount: number;
  menuPackageId: string;
  menuPackage?: MenuPackage;
  decorPackageId?: string;
  decorPackage?: DecorPackage;
  decorSelection?: BookingDecorSelection;
  items?: BookingMenuSelection[];
  extraServiceIds: string[];
  totalPrice: number;
  depositAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  reviewReason?: string;
  reviewedAt?: string;
  chatThreadId?: string;
  chatEligible?: boolean;
  createdAt: string;
}

export interface HallSlot {
  id: string;
  hallId: string;
  date: string;
  slot: EventSlot;
  bookingId: string;
  status: "locked" | "released";
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  method: "manual" | "jazzcash" | "easypaisa";
  status: PaymentStatus;
  reference?: string;
  receiptUrl?: string;
  paymentNote?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  linkUrl?: string | null;
  metadata?: Record<string, unknown>;
  read: boolean;
  createdAt: string;
}

export interface BookingChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  body: string;
  readAt?: string | null;
  createdAt: string;
}

export interface BookingChatThread {
  id: string;
  bookingId: string;
  customerId: string;
  ownerId: string;
  venueId: string;
  customerName: string;
  customerPhone: string;
  venueName: string;
  hallName: string;
  eventType?: string | null;
  date: string;
  slot: EventSlot;
  totalPrice: number;
  paymentStatus: PaymentStatus;
  lastMessageAt?: string | null;
  lastMessageBody?: string | null;
  lastMessageSenderId?: string | null;
  customerLastReadAt?: string | null;
  ownerLastReadAt?: string | null;
  unreadCount: number;
  messages?: BookingChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface DailyReport {
  id: string;
  hallId: string;
  date: string;
  bookingsCount: number;
  revenue: number;
  utilizationRate: number;
}

export interface MonthlyReport {
  id: string;
  hallId: string;
  month: string;
  bookingsCount: number;
  revenue: number;
  utilizationRate: number;
}

export interface DashboardMetrics {
  totalBookings: number;
  pendingRequests: number;
  confirmedRevenue: number;
  occupancyRate: number;
  totalVenues: number;
  totalHalls: number;
}

export interface OwnerAccountSummary {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt?: string | null;
  createdAt: string;
  venueCount: number;
  hallCount: number;
  onboardingState: OwnerAccountOnboardingState;
}

export interface SuperAdminOverview {
  totalOwners: number;
  activeOwners: number;
  inactiveOwners: number;
  pendingSetupOwners: number;
  portfolioReadyOwners: number;
  totalVenues: number;
  totalHalls: number;
  recentOwners: OwnerAccountSummary[];
}
