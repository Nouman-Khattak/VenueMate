import { notFound } from "next/navigation";

import { BookingChatPanel } from "@/components/messages/booking-chat-panel";
import { MaterialPageContainer } from "@/components/material";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { getOwnerChatThread } from "@/lib/supabase/data";

export default async function MessageThreadPage({ params }: { params: Promise<{ threadId: string }> }) {
  const user = await requireSubscribedOwnerUser();
  const { threadId } = await params;
  const thread = await getOwnerChatThread(user, threadId);

  if (!thread) {
    notFound();
  }

  return (
    <MaterialPageContainer>
      <BookingChatPanel thread={thread} currentUserId={user.id} />
    </MaterialPageContainer>
  );
}
