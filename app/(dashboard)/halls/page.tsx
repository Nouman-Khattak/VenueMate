import { HallManagementView } from "@/components/halls/hall-management-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireAdminUser } from "@/lib/auth/session";
import { getHalls, getVenues } from "@/lib/supabase/data";

export default async function HallsPage() {
  const user = await requireAdminUser();
  const [halls, venues] = await Promise.all([
    getHalls(user),
    getVenues(user)
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inventory"
        title="Hall Management"
        description="Configure individual rooms and spaces inside your venues/marquees."
      />
      <HallManagementView
        halls={halls}
        venues={venues}
      />
    </div>
  );
}
