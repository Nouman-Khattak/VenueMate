import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { requireSuperAdminUser } from "@/lib/auth/session";
import { getOwnerAccounts } from "@/lib/supabase/data";
import { OwnerAccountManagement } from "@/components/admin/owner-account-management";

export default async function AdminUsersPage() {
  await requireSuperAdminUser();
  const ownerAccounts = await getOwnerAccounts();

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Owner Accounts"
        subtitle="Provision and govern owner access without exposing venue, hall, menu, or booking operations."
      />
      <OwnerAccountManagement ownerAccounts={ownerAccounts} />
    </MaterialPageContainer>
  );
}
