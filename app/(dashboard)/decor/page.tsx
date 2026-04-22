import { MaterialPageContainer, MaterialPageHeader } from "@/components/material";
import { DecorManagementView } from "@/components/decor/decor-management-view";
import { getVenueDecorData } from "@/app/actions/decor-actions";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { getVenues } from "@/lib/supabase/data";

export default async function DecorPage({
  searchParams,
}: {
  searchParams: Promise<{ venueId?: string }>;
}) {
  const user = await requireSubscribedOwnerUser();
  const venues = await getVenues(user);

  const { venueId } = await searchParams;
  const selectedVenueId = venueId || venues[0]?.id;

  const decorPackages = selectedVenueId
    ? await getVenueDecorData(selectedVenueId)
    : [];

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Decor Management"
        subtitle="Create venue-level decor packages that customers can choose during booking."
      />
      <DecorManagementView
        venues={venues}
        selectedVenueId={selectedVenueId || ""}
        decorPackages={decorPackages}
      />
    </MaterialPageContainer>
  );
}
