import { requireAdminUser } from "@/lib/auth/session";
import { getVenues } from "@/lib/supabase/data";
import { getHallMenuData } from "@/app/actions/menu-actions";
import { MenuManagementView } from "@/components/menu/menu-management-view";
import { PageHeader } from "@/components/shared/page-header";

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ venueId?: string }>;
}) {
  const user = await requireAdminUser();
  const venues = await getVenues(user);
  
  const { venueId } = await searchParams;
  const selectedVenueId = venueId || venues[0]?.id;

  const menuData = selectedVenueId 
    ? await getHallMenuData(selectedVenueId)
    : { categories: [], items: [], packages: [] };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Culinary Experience"
        title="Menu Management"
        description="Craft your dishes, group them into categories, and build dynamic packages with slots."
      />
      
      <MenuManagementView 
        venues={venues}
        selectedVenueId={selectedVenueId}
        menuData={menuData}
      />
    </div>
  );
}
