import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { getBookings, getHalls, getVenues } from "@/lib/supabase/data";
import { CalendarView } from "@/components/calendar/calendar-view";

export default async function CalendarPage() {
  const user = await requireSubscribedOwnerUser();
  const [bookings, halls, venues] = await Promise.all([getBookings(user), getHalls(user), getVenues(user)]);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Schedule Center"
        subtitle="High-fidelity occupancy monitoring across venues. Manage lunch and dinner slots with precise controls."
      />

      <CalendarView 
        initialVenues={venues}
        initialHalls={halls} 
        initialBookings={bookings} 
      />
    </MaterialPageContainer>
  );
}
