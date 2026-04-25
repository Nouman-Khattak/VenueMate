import { VenueManagementView } from "@/components/venues/venue-management-view";
import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { getVenues, getMenuPackages, getExtraServices } from "@/lib/supabase/data";

export default async function VenuesPage() {
  const user = await requireSubscribedOwnerUser();
  const [venues, menuPackages, extraServices] = await Promise.all([
    getVenues(user),
    getMenuPackages(user),
    getExtraServices(user)
  ]);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Venue Management"
        subtitle="Configure your building/marquee details, menus, and extra services."
      />
      <VenueManagementView
        venues={venues}
        menuPackages={menuPackages}
        extraServices={extraServices}
      />
    </MaterialPageContainer>
  );
}
