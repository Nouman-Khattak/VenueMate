import { ReportsView } from "@/components/reports/reports-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireAdminUser } from "@/lib/auth/session";
import { getReports } from "@/lib/supabase/data";

export default async function ReportsPage() {
  const user = await requireAdminUser();
  const reports = await getReports(user);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Performance"
        title="Reports"
        description="Review daily booking activity, monthly revenue, and utilization using derived report documents."
      />
      <ReportsView daily={reports.daily} monthly={reports.monthly} />
    </div>
  );
}
