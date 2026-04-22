import { MaterialPageContainer, MaterialPageHeader } from "@/components/material";
import { OwnerSubscriptionView } from "@/components/subscription/owner-subscription-view";
import { requireOwnerUser } from "@/lib/auth/session";
import { getOwnerSubscriptionSummary } from "@/lib/supabase/data";

export default async function SubscriptionPage() {
  const user = await requireOwnerUser();
  const summary = await getOwnerSubscriptionSummary(user);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Subscription"
        subtitle="Upload monthly payment proof, track review status, and keep your owner workspace active."
      />
      <OwnerSubscriptionView summary={summary} />
    </MaterialPageContainer>
  );
}
