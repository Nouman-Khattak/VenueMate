import { createClient } from "@/lib/supabase/server";
import type {
  AdminRole,
  AdminUser,
  DecorPackage,
  OwnerAccountOnboardingState,
  Booking,
  DailyReport,
  DashboardMetrics,
  ExtraService,
  Hall,
  Invoice,
  MenuPackage,
  MonthlyReport,
  NotificationItem,
  OwnerAccountSummary,
  OwnerSubscriptionSummary,
  Payment,
  SubscriptionPaymentSubmission,
  SubscriptionPlan,
  SubscriptionStatus,
  SuperAdminOverview,
  Venue
} from "@/types";
import { ADMIN_ROLES } from "@/types";

function assertOwnerScope(user: AdminUser) {
  if (user.role !== ADMIN_ROLES.OWNER) {
    throw new Error("Owner scope required");
  }
}

function getDerivedSubscriptionStatus(
  status: string | null | undefined,
  expiresAt: string | null | undefined
): SubscriptionStatus {
  if (status === "pending") {
    return "pending";
  }

  if (status === "active" && expiresAt) {
    return new Date(expiresAt).getTime() > Date.now() ? "active" : "expired";
  }

  if (status === "expired") {
    return "expired";
  }

  return "inactive";
}

async function createSignedReceiptUrl(supabase: Awaited<ReturnType<typeof createClient>>, receiptPath?: string | null) {
  if (!receiptPath) {
    return null;
  }

  const { data, error } = await supabase.storage
    .from("subscription-receipts")
    .createSignedUrl(receiptPath, 60 * 60);

  if (error) {
    return null;
  }

  return data.signedUrl;
}

async function mapSubscriptionSubmission(
  supabase: Awaited<ReturnType<typeof createClient>>,
  row: any
): Promise<SubscriptionPaymentSubmission> {
  return {
    id: row.id,
    ownerId: row.owner_id,
    ownerName: row.owner?.full_name,
    ownerEmail: row.owner?.email,
    planId: row.plan_id,
    planName: row.subscription_plans?.name,
    amount: row.amount,
    paymentMethod: row.payment_method,
    transactionId: row.transaction_id,
    receiptPath: row.receipt_path,
    receiptUrl: await createSignedReceiptUrl(supabase, row.receipt_path),
    note: row.note,
    status: row.status,
    rejectionReason: row.rejection_reason,
    reviewedBy: row.reviewed_by,
    reviewedByName: row.reviewer?.full_name,
    reviewedAt: row.reviewed_at,
    effectivePeriodStart: row.effective_period_start,
    effectivePeriodEnd: row.effective_period_end,
    createdAt: row.created_at
  };
}

function mapOwnerAccount(profile: any): OwnerAccountSummary {
  const venueCount = profile.venues?.length ?? 0;
  const hallCount = profile.venues?.reduce((sum: number, venue: any) => sum + (venue.halls?.length ?? 0), 0) ?? 0;
  const onboardingState: OwnerAccountOnboardingState =
    venueCount === 0 ? "account_ready" : hallCount === 0 ? "venue_pending" : "portfolio_ready";

  return {
    id: profile.id,
    fullName: profile.full_name,
    email: profile.email,
    role: profile.role as AdminRole,
    isActive: profile.is_active,
    subscriptionStatus: getDerivedSubscriptionStatus(profile.subscription_status, profile.subscription_expires_at),
    subscriptionExpiresAt: profile.subscription_expires_at,
    createdAt: profile.created_at,
    venueCount,
    hallCount,
    onboardingState
  };
}

function mapSubscriptionPlan(row: any): SubscriptionPlan {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    amount: row.amount,
    currency: row.currency,
    billingIntervalMonths: row.billing_interval_months,
    isActive: row.is_active,
    easypaisaInstructions: row.easypaisa_instructions,
    jazzcashInstructions: row.jazzcash_instructions,
    bankTransferInstructions: row.bank_transfer_instructions,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapDecorPackage(row: any): DecorPackage {
  return {
    id: row.id,
    venueId: row.venue_id,
    name: row.name,
    description: row.description,
    price: Number(row.price ?? row.base_price ?? 0),
    imageUrl: row.image_url ?? row.cover_image_url,
    themeType: row.theme_type,
    suitableEventType: row.suitable_event_type,
    basePrice: Number(row.base_price ?? row.price ?? 0),
    coverImageUrl: row.cover_image_url ?? row.image_url,
    shortDescription: row.short_description ?? row.description,
    status: row.status ?? "active",
    galleryImages: row.gallery_images ?? [],
    items: [],
    addons: [],
    customizationOptions: [],
    createdAt: row.created_at
  };
}

export async function getInvoices(user: AdminUser): Promise<Invoice[]> {
  assertOwnerScope(user);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invoices")
    .select("*, bookings!inner(customer_name, event_type, date, halls!inner(name, venues!inner(owner_id)))")
    .eq("bookings.halls.venues.owner_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (data || []).map((row: any) => ({
    id: row.id,
    bookingId: row.booking_id,
    invoiceNumber: row.invoice_number,
    issueDate: row.issue_date,
    dueDate: row.due_date,
    status: row.status,
    totalAmount: row.total_amount,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    booking: {
      customerName: row.bookings.customer_name,
      eventType: row.bookings.event_type,
      date: row.bookings.date,
      hallName: row.bookings.halls.name
    }
  })) as any[];
}

export async function getInvoiceById(id: string, user: AdminUser): Promise<Invoice | null> {
  assertOwnerScope(user);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      bookings!inner(
        *,
        halls!inner(
          *,
          venues!inner(*)
        ),
        menu_packages(*),
        decor_packages(*),
        booking_menu_selections(*, menu_items(*)),
        booking_decor_selections(
          *,
          booking_decor_addons(*),
          booking_decor_customizations(*)
        ),
        payments(*)
      )
    `)
    .eq("id", id)
    .eq("bookings.halls.venues.owner_id", user.id)
    .single();
  if (error) return null;

  // Manual RLS check for safety if needed, though Supabase RLS handles it
  
  return {
    id: data.id,
    bookingId: data.booking_id,
    invoiceNumber: data.invoice_number,
    issueDate: data.issue_date,
    dueDate: data.due_date,
    status: data.status,
    totalAmount: data.total_amount,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    booking: data.bookings // This will need more precise mapping in the UI
  } as any;
}

export async function getDashboardMetrics(user: AdminUser): Promise<DashboardMetrics> {
  assertOwnerScope(user);
  const [bookings, payments, venues, halls] = await Promise.all([
    getBookings(user),
    getPayments(user),
    getVenues(user),
    getHalls(user)
  ]);

  return {
    totalBookings: bookings.length,
    pendingRequests: bookings.filter((booking) => booking.status === "pending").length,
    confirmedRevenue: payments
      .filter((payment) => payment.status === "paid")
      .reduce((sum, payment) => sum + payment.amount, 0),
    occupancyRate: bookings.length ? Math.round((bookings.filter((b) => b.status === "approved").length / bookings.length) * 100) : 0,
    totalVenues: venues.length,
    totalHalls: halls.length
  };
}

export async function getVenues(user: AdminUser): Promise<Venue[]> {
  assertOwnerScope(user);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("venues")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (data || []).map((row) => ({
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    city: row.city,
    address: row.address,
    description: row.description,
    coverImage: row.cover_image,
    gallery: row.gallery,
    status: row.status,
    createdAt: row.created_at
  }));
}

export async function getHalls(user: AdminUser): Promise<Hall[]> {
  assertOwnerScope(user);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("halls")
    .select("*, venues!inner(owner_id)")
    .eq("venues.owner_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (data || []).map((row) => ({
    id: row.id,
    venueId: row.venue_id,
    name: row.name,
    capacity: row.capacity,
    hallRent: row.hall_rent,
    status: row.status,
    createdAt: row.created_at
  }));
}

export async function getMenuPackages(user: AdminUser): Promise<MenuPackage[]> {
  assertOwnerScope(user);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("menu_packages")
    .select("*, venues!inner(owner_id)")
    .eq("venues.owner_id", user.id);
  if (error) throw error;

  return (data || []).map((row) => ({
    id: row.id,
    venueId: row.venue_id,
    name: row.name,
    pricePerHead: row.price_per_head,
    items: row.items,
    createdAt: row.created_at
  }));
}

export async function getDecorPackages(user: AdminUser): Promise<DecorPackage[]> {
  assertOwnerScope(user);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("decor_packages")
    .select("*, venues!inner(owner_id)")
    .eq("venues.owner_id", user.id)
    .order("name");
  if (error) throw error;

  return (data || []).map((row) => ({
    ...mapDecorPackage(row)
  }));
}

export async function getExtraServices(user: AdminUser): Promise<ExtraService[]> {
  assertOwnerScope(user);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("extra_services")
    .select("*, venues!inner(owner_id)")
    .eq("venues.owner_id", user.id);
  if (error) throw error;

  return (data || []).map((row) => ({
    id: row.id,
    venueId: row.venue_id,
    name: row.name,
    price: row.price,
    pricingModel: row.pricing_model
  }));
}

export async function getBookings(user: AdminUser): Promise<Booking[]> {
  assertOwnerScope(user);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      halls!inner(venues!inner(owner_id)),
      menu_packages(*),
      decor_packages(*),
      booking_menu_selections(*, menu_items(*)),
      decorSelection:booking_decor_selections(
        *,
        addons:booking_decor_addons(*),
        customizations:booking_decor_customizations(*)
      )
    `)
    .eq("halls.venues.owner_id", user.id)
    .order("date", { ascending: true });
  if (error) throw error;

  return (data || []).map((row: any) => ({
    id: row.id,
    hallId: row.hall_id,
    userId: row.user_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    eventType: row.event_type,
    date: row.date,
    slot: row.slot,
    guestCount: row.guest_count,
    totalPrice: row.total_price,
    depositAmount: row.deposit_amount,
    menuPackageId: row.menu_package_id,
    decorPackageId: row.decor_package_id,
    menuPackage: row.menu_packages ? {
      id: row.menu_packages.id,
      name: row.menu_packages.name,
      pricePerHead: row.menu_packages.price_per_head,
      createdAt: row.menu_packages.created_at
    } : undefined,
    decorPackage: row.decor_packages ? mapDecorPackage(row.decor_packages) : undefined,
    decorSelection: row.decorSelection?.[0] ? {
      id: row.decorSelection[0].id,
      bookingId: row.decorSelection[0].booking_id,
      decorPackageId: row.decorSelection[0].decor_package_id,
      packageName: row.decorSelection[0].package_name,
      basePrice: Number(row.decorSelection[0].base_price ?? 0),
      addonsTotal: Number(row.decorSelection[0].addons_total ?? 0),
      customizationTotal: Number(row.decorSelection[0].customization_total ?? 0),
      finalDecorTotal: Number(row.decorSelection[0].final_decor_total ?? 0),
      addons: (row.decorSelection[0].addons || []).map((addon: any) => ({
        id: addon.id,
        addonName: addon.addon_name,
        category: addon.category,
        price: Number(addon.price ?? 0)
      })),
      customizations: (row.decorSelection[0].customizations || []).map((customization: any) => ({
        id: customization.id,
        optionName: customization.option_name,
        selectedValue: customization.selected_value,
        priceDelta: Number(customization.price_delta ?? 0)
      }))
    } : undefined,
    items: row.booking_menu_selections?.map((sel: any) => ({
      id: sel.id,
      bookingId: sel.booking_id,
      menuItemId: sel.menu_item_id,
      menuItem: sel.menu_items ? {
        id: sel.menu_items.id,
        name: sel.menu_items.name,
        categoryId: sel.menu_items.category_id
      } : undefined
    })),
    status: row.status,
    paymentStatus: row.payment_status,
    createdAt: row.created_at
  })) as Booking[];
}

export async function getPayments(user: AdminUser): Promise<Payment[]> {
  assertOwnerScope(user);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("*, bookings!inner(hall_id, halls!inner(venues!inner(owner_id)))")
    .eq("bookings.halls.venues.owner_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (data || []).map((row) => ({
    id: row.id,
    bookingId: row.booking_id,
    amount: row.amount,
    method: row.method,
    status: row.status,
    reference: row.reference,
    receiptUrl: row.receipt_url,
    paymentNote: row.payment_note,
    createdAt: row.created_at
  })) as Payment[];
}

export async function getNotifications(user: AdminUser): Promise<NotificationItem[]> {
  assertOwnerScope(user);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    title: row.title,
    body: row.body,
    type: row.type,
    read: row.read,
    createdAt: row.created_at
  })) as NotificationItem[];
}

export async function getStandardSubscriptionPlan(): Promise<SubscriptionPlan | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subscription_plans")
    .select("*")
    .eq("code", "standard")
    .single();

  if (error) {
    return null;
  }

  return mapSubscriptionPlan(data);
}

export async function getOwnerSubscriptionSummary(user: AdminUser): Promise<OwnerSubscriptionSummary> {
  assertOwnerScope(user);
  const supabase = await createClient();

  const [{ data: planData }, { data: submissionsData, error: submissionsError }] = await Promise.all([
    supabase
      .from("subscription_plans")
      .select("*")
      .eq("code", "standard")
      .single(),
    supabase
      .from("subscription_payment_submissions")
      .select(`
        *,
        subscription_plans(name),
        reviewer:profiles!subscription_payment_submissions_reviewed_by_fkey(full_name)
      `)
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
  ]);

  if (submissionsError) {
    throw submissionsError;
  }

  const submissions = await Promise.all(
    (submissionsData || []).map((row) => mapSubscriptionSubmission(supabase, row))
  );

  return {
    status: user.subscriptionStatus,
    expiresAt: user.subscriptionExpiresAt,
    plan: planData ? mapSubscriptionPlan(planData) : null,
    hasPendingSubmission: submissions.some((submission) => submission.status === "pending"),
    latestSubmission: submissions[0] ?? null,
    submissions
  };
}

export async function getSubscriptionAdminData(): Promise<{
  plan: SubscriptionPlan | null;
  submissions: SubscriptionPaymentSubmission[];
}> {
  const supabase = await createClient();
  const [{ data: planData }, { data: submissionsData, error: submissionsError }] = await Promise.all([
    supabase
      .from("subscription_plans")
      .select("*")
      .eq("code", "standard")
      .single(),
    supabase
      .from("subscription_payment_submissions")
      .select(`
        *,
        subscription_plans(name),
        owner:profiles!subscription_payment_submissions_owner_id_fkey(full_name, email),
        reviewer:profiles!subscription_payment_submissions_reviewed_by_fkey(full_name)
      `)
      .order("created_at", { ascending: false })
  ]);

  if (submissionsError) {
    throw submissionsError;
  }

  return {
    plan: planData ? mapSubscriptionPlan(planData) : null,
    submissions: await Promise.all(
      (submissionsData || []).map((row) => mapSubscriptionSubmission(supabase, row))
    )
  };
}

export async function getOwnerAccounts(): Promise<OwnerAccountSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, is_active, subscription_status, subscription_expires_at, created_at, venues(id, halls(id))")
    .eq("role", ADMIN_ROLES.OWNER)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map(mapOwnerAccount);
}

export async function getSuperAdminOverview(): Promise<SuperAdminOverview> {
  const ownerAccounts = await getOwnerAccounts();

  return {
    totalOwners: ownerAccounts.length,
    activeOwners: ownerAccounts.filter((owner) => owner.isActive).length,
    inactiveOwners: ownerAccounts.filter((owner) => !owner.isActive).length,
    pendingSetupOwners: ownerAccounts.filter((owner) => owner.onboardingState !== "portfolio_ready").length,
    portfolioReadyOwners: ownerAccounts.filter((owner) => owner.onboardingState === "portfolio_ready").length,
    totalVenues: ownerAccounts.reduce((sum, owner) => sum + owner.venueCount, 0),
    totalHalls: ownerAccounts.reduce((sum, owner) => sum + owner.hallCount, 0),
    recentOwners: ownerAccounts.slice(0, 5)
  };
}

export async function getReports(user: AdminUser): Promise<{
  daily: DailyReport[];
  monthly: MonthlyReport[];
}> {
  assertOwnerScope(user);
  return {
    daily: [],
    monthly: []
  };
}
