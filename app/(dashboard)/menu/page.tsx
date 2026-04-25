import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { getVenues } from "@/lib/supabase/data";
import { getHallMenuData } from "@/app/actions/menu-actions";
import { MenuManagementView } from "@/components/menu/menu-management-view";
import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ venueId?: string }>;
}) {
  const user = await requireSubscribedOwnerUser();
  const venues = await getVenues(user);
  
  const { venueId } = await searchParams;
  const selectedVenueId = venueId || venues[0]?.id;

  const menuData = selectedVenueId 
    ? await getHallMenuData(selectedVenueId)
    : { categories: [], items: [], packages: [] };

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Menu Management"
        subtitle="Culinary management - configure dishes, categories, and meal packages."
      />
      <MenuManagementView
        venues={venues}
        selectedVenueId={selectedVenueId || ""}
        menuData={menuData}
      />
    </MaterialPageContainer>
  );
}
