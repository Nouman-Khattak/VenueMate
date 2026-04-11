import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { PageHeader } from "@/components/shared/page-header";
import { getBookings, getDashboardMetrics, getHalls, getNotifications, getPayments, getVenues } from "@/lib/supabase/data";
import { requireAdminUser } from "@/lib/auth/session";

export default async function DashboardPage() {
  const user = await requireAdminUser();
  const [metrics, halls, venues, bookings, notifications, payments] = await Promise.all([
    getDashboardMetrics(user),
    getHalls(user),
    getVenues(user),
    getBookings(user),
    getNotifications(user),
    getPayments(user)
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations Snapshot"
        title="Dashboard"
        description="Track booking demand, deposits, and owner response queues in one place."
      />
      <DashboardOverview
        metrics={metrics}
        halls={halls}
        venues={venues}
        bookings={bookings}
        notifications={notifications}
        payments={payments}
      />
    </div>
  );
}
