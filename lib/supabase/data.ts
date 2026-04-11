import { createClient } from "@/lib/supabase/server";
import type {
  AdminUser,
  Booking,
  DailyReport,
  DashboardMetrics,
  ExtraService,
  Hall,
  Invoice,
  MenuPackage,
  MonthlyReport,
  NotificationItem,
  Payment,
  Venue
} from "@/types";

export async function getInvoices(user: AdminUser): Promise<Invoice[]> {
  const supabase = await createClient();
  let query = supabase
    .from("invoices")
    .select("*, bookings!inner(customer_name, event_type, date, halls!inner(name, venues!inner(owner_id)))")
    .order("created_at", { ascending: false });

  if (user.role === "owner") {
    query = query.eq("bookings.halls.venues.owner_id", user.id);
  }

  const { data, error } = await query;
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
  const supabase = await createClient();
  let query = supabase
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
        booking_menu_selections(*, menu_items(*)),
        payments(*)
      )
    `)
    .eq("id", id)
    .single();

  const { data, error } = await query;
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
  const supabase = await createClient();
  let query = supabase.from("venues").select("*").order("created_at", { ascending: false });

  if (user.role === "owner") {
    query = query.eq("owner_id", user.id);
  }

  const { data, error } = await query;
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
  const supabase = await createClient();
  // Join with venues to check owner_id
  let query = supabase.from("halls").select("*, venues!inner(owner_id)").order("created_at", { ascending: false });

  if (user.role === "owner") {
    query = query.eq("venues.owner_id", user.id);
  }

  const { data, error } = await query;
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
  const supabase = await createClient();
  let query = supabase.from("menu_packages").select("*, venues!inner(owner_id)");

  if (user.role === "owner") {
    query = query.eq("venues.owner_id", user.id);
  }

  const { data, error } = await query;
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

export async function getExtraServices(user: AdminUser): Promise<ExtraService[]> {
  const supabase = await createClient();
  let query = supabase.from("extra_services").select("*, venues!inner(owner_id)");

  if (user.role === "owner") {
    query = query.eq("venues.owner_id", user.id);
  }

  const { data, error } = await query;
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
  const supabase = await createClient();
  let query = supabase
    .from("bookings")
    .select("*, halls!inner(venues!inner(owner_id)), menu_packages(*), booking_menu_selections(*, menu_items(*))")
    .order("date", { ascending: true });

  if (user.role === "owner") {
    query = query.eq("halls.venues.owner_id", user.id);
  }

  const { data, error } = await query;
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
    menuPackage: row.menu_packages ? {
      id: row.menu_packages.id,
      name: row.menu_packages.name,
      pricePerHead: row.menu_packages.price_per_head,
      createdAt: row.menu_packages.created_at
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
  const supabase = await createClient();
  let query = supabase.from("payments").select("*, bookings!inner(hall_id, halls!inner(venues!inner(owner_id)))").order("created_at", { ascending: false });

  if (user.role === "owner") {
    query = query.eq("bookings.halls.venues.owner_id", user.id);
  }

  const { data, error } = await query;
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

export async function getAdminUsers() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*, venues(count, halls(count))")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map((profile: any) => {
    const venueCount = profile.venues?.length ?? 0;
    const hallCount = profile.venues?.reduce((sum: number, v: any) => sum + (v.halls?.[0]?.count ?? 0), 0) ?? 0;
    
    return {
      id: profile.id,
      fullName: profile.full_name,
      email: profile.email,
      role: profile.role,
      isActive: profile.is_active,
      venueCount,
      hallCount
    };
  });
}

export async function getReports(user: AdminUser): Promise<{
  daily: DailyReport[];
  monthly: MonthlyReport[];
}> {
  return {
    daily: [],
    monthly: []
  };
}
