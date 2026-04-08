import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { requireAdminUser } from "@/lib/auth/session";
import { getBookings, getHalls } from "@/lib/supabase/data";
import { formatDate } from "@/lib/utils/format";

export default async function CalendarPage() {
  const user = await requireAdminUser();
  const [bookings, halls] = await Promise.all([getBookings(user), getHalls(user)]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Availability"
        title="Calendar View"
        description="Monitor lunch and dinner slot occupancy across halls without leaving the admin panel."
      />

      <div className="space-y-4">
        {bookings.map((booking) => {
          const hall = halls.find((item) => item.id === booking.hallId);

          return (
            <article
              key={booking.id}
              className="rounded-[28px] border border-border/80 bg-surface p-5 shadow-soft"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-display text-2xl text-ink">{formatDate(booking.date)}</p>
                  <p className="text-sm text-ink/60">
                    {hall?.name} • {booking.slot} • {booking.customerName}
                  </p>
                </div>
                <div className="flex gap-2">
                  <StatusBadge value={booking.slot} />
                  <StatusBadge value={booking.status} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
