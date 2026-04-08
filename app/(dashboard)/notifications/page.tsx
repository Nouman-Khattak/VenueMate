import { NotificationsView } from "@/components/notifications/notifications-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireAdminUser } from "@/lib/auth/session";
import { getNotifications } from "@/lib/supabase/data";

export default async function NotificationsPage() {
  const user = await requireAdminUser();
  const notifications = await getNotifications(user);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Track booking approvals, payment confirmations, and upcoming event reminders."
      />
      <NotificationsView notifications={notifications} />
    </div>
  );
}
