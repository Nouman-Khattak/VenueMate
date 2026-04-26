import { MessagesInbox } from "@/components/messages/messages-inbox";
import { MaterialPageContainer, MaterialPageHeader } from "@/components/material";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { getOwnerChatThreads } from "@/lib/supabase/data";

export default async function MessagesPage() {
  const user = await requireSubscribedOwnerUser();
  const threads = await getOwnerChatThreads(user);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Messages"
        subtitle="Coordinate with customers after approved bookings and uploaded payment proof."
      />
      <MessagesInbox threads={threads} />
    </MaterialPageContainer>
  );
}
