import { HallManagementView } from "@/components/halls/hall-management-view";
import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { getHalls, getVenues } from "@/lib/supabase/data";

export default async function HallsPage() {
  const user = await requireSubscribedOwnerUser();
  const [halls, venues] = await Promise.all([
    getHalls(user),
    getVenues(user)
  ]);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Hall Management"
        subtitle="Configure individual rooms and spaces inside your venues/marquees."
      />
      <HallManagementView halls={halls} venues={venues} />
    </MaterialPageContainer>
  );
}
