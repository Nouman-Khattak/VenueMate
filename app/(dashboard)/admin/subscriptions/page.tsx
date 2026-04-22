import { MaterialPageContainer, MaterialPageHeader } from "@/components/material";
import { SubscriptionBillingManagement } from "@/components/admin/subscription-billing-management";
import { requireSuperAdminUser } from "@/lib/auth/session";
import { getSubscriptionAdminData } from "@/lib/supabase/data";

export default async function AdminSubscriptionsPage() {
  await requireSuperAdminUser();
  const { plan, submissions } = await getSubscriptionAdminData();

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Plans & Billing"
        subtitle="Manage the Standard monthly owner plan and review uploaded activation or renewal payments."
      />
      <SubscriptionBillingManagement plan={plan} submissions={submissions} />
    </MaterialPageContainer>
  );
}
