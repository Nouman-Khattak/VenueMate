import { VenueManagementView } from "@/components/venues/venue-management-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireAdminUser } from "@/lib/auth/session";
import { getVenues, getMenuPackages, getExtraServices } from "@/lib/supabase/data";

export default async function VenuesPage() {
  const user = await requireAdminUser();
  const [venues, menuPackages, extraServices] = await Promise.all([
    getVenues(user),
    getMenuPackages(user),
    getExtraServices(user)
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inventory"
        title="Venue Management"
        description="Configure your building/marquee details, menus, and extra services."
      />
      <VenueManagementView
        venues={venues}
        menuPackages={menuPackages}
        extraServices={extraServices}
      />
    </div>
  );
}
