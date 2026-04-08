import { BookingManagementView } from "@/components/bookings/booking-management-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireAdminUser } from "@/lib/auth/session";
import { getBookings, getHalls, getPayments } from "@/lib/supabase/data";

export default async function BookingsPage() {
  const user = await requireAdminUser();
  const [bookings, halls, payments] = await Promise.all([
    getBookings(user),
    getHalls(user),
    getPayments(user)
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Requests"
        title="Booking Management"
        description="Review incoming requests, lock slots safely, and record deposit payments."
      />
      <BookingManagementView bookings={bookings} halls={halls} payments={payments} />
    </div>
  );
}
