import { NotificationsView } from "@/components/notifications/notifications-view";
import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { getNotifications } from "@/lib/supabase/data";

export default async function NotificationsPage() {
  const user = await requireSubscribedOwnerUser();
  const notifications = await getNotifications(user);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Notifications"
        subtitle="Track booking approvals, payment confirmations, and upcoming event reminders."
      />
      <NotificationsView notifications={notifications} />
    </MaterialPageContainer>
  );
}
