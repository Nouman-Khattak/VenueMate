import { NotificationsView } from "@/components/notifications/notifications-view";
import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { requireOwnerUser } from "@/lib/auth/session";
import { getNotifications } from "@/lib/supabase/data";

export default async function NotificationsPage() {
  const user = await requireOwnerUser();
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
