import { ReportsView } from "@/components/reports/reports-view";
import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { getReports } from "@/lib/supabase/data";

export default async function ReportsPage() {
  const user = await requireSubscribedOwnerUser();
  const reports = await getReports(user);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Reports"
        subtitle="Review daily booking activity, monthly revenue, and utilization using derived report documents."
      />
      <ReportsView daily={reports.daily} monthly={reports.monthly} />
    </MaterialPageContainer>
  );
}
