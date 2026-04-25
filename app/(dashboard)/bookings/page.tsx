import { BookingManagementView } from "@/components/bookings/booking-management-view";
import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { getBookings, getHalls, getPayments } from "@/lib/supabase/data";

export default async function BookingsPage() {
  const user = await requireSubscribedOwnerUser();
  const [bookings, halls, payments] = await Promise.all([
    getBookings(user),
    getHalls(user),
    getPayments(user)
  ]);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Booking Management"
        subtitle="Review incoming requests, lock slots safely, and record deposit payments."
      />
      <BookingManagementView
        bookings={bookings}
        halls={halls}
        payments={payments}
      />
    </MaterialPageContainer>
  );
}
