import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { SuperAdminDashboard } from "@/components/admin/super-admin-dashboard";
import {
  getBookings,
  getDashboardMetrics,
  getHalls,
  getNotifications,
  getPayments,
  getSuperAdminOverview,
  getVenues
} from "@/lib/supabase/data";
import { requireAdminUser } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/types";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const user = await requireAdminUser();

  if (user.role === ADMIN_ROLES.SUPER_ADMIN) {
    const overview = await getSuperAdminOverview();

    return (
      <MaterialPageContainer>
        <MaterialPageHeader
          title="Platform Overview"
          subtitle="Create owner accounts, monitor platform readiness, and keep venue operations delegated to hall owners."
        />
        <SuperAdminDashboard overview={overview} />
      </MaterialPageContainer>
    );
  }

  if (!user.hasOperationalAccess) {
    redirect("/subscription");
  }

  const [metrics, halls, venues, bookings, notifications, payments] = await Promise.all([
    getDashboardMetrics(user),
    getHalls(user),
    getVenues(user),
    getBookings(user),
    getNotifications(user),
    getPayments(user)
  ]);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Dashboard"
        subtitle="Track booking demand, deposits, and owner response queues in one place."
      />
      <DashboardOverview
        metrics={metrics}
        halls={halls}
        venues={venues}
        bookings={bookings}
        notifications={notifications}
        payments={payments}
      />
    </MaterialPageContainer>
  );
}
