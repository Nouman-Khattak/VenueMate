import { PageHeader } from "@/components/shared/page-header";
import { requireAdminUser } from "@/lib/auth/session";
import { getBookings, getHalls } from "@/lib/supabase/data";
import { CalendarView } from "@/components/calendar/calendar-view";

export default async function CalendarPage() {
  const user = await requireAdminUser();
  const [bookings, halls] = await Promise.all([getBookings(user), getHalls(user)]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Availability"
        title="Schedule Center"
        description="High-fidelity occupancy monitoring across venues. Manage lunch and dinner slots with precise HUD controls."
      />

      <CalendarView 
        initialHalls={halls} 
        initialBookings={bookings} 
      />
    </div>
  );
}
