import { NotificationsView } from "@/components/notifications/notifications-view";
import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { requireAdminUser } from "@/lib/auth/session";
import { getNotifications } from "@/lib/supabase/data";

export default async function NotificationsPage() {
  const user = await requireAdminUser();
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
