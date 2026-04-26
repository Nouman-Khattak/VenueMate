import Link from "next/link";
import { CalendarDays, MessageSquareText, Phone, Sparkles } from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { BookingChatThread } from "@/types";

interface MessagesInboxProps {
  threads: BookingChatThread[];
}

export function MessagesInbox({ threads }: MessagesInboxProps) {
  if (threads.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-border/70 bg-card p-12 text-center shadow-elegant">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
          <MessageSquareText size={28} strokeWidth={1.6} />
        </div>
        <h2 className="mt-5 font-bodoni text-3xl font-bold text-foreground">No booking chats yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-muted-foreground">
          Customer chats appear here after an approved booking has payment proof uploaded and the customer opens the conversation.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {threads.map((thread) => (
        <Link
          key={thread.id}
          href={`/messages/${thread.id}`}
          className="group grid gap-5 rounded-[2rem] border border-border/60 bg-card p-6 shadow-elegant transition-all hover:-translate-y-0.5 hover:border-secondary/30 hover:shadow-xl lg:grid-cols-[1fr_auto]"
        >
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-bodoni text-2xl font-bold text-foreground">{thread.customerName}</h2>
                  {thread.unreadCount > 0 ? (
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-secondary-foreground">
                      {thread.unreadCount} new
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                  {thread.venueName} / {thread.hallName}
                </p>
              </div>
              <StatusBadge value={thread.paymentStatus} />
            </div>

            <p className="line-clamp-2 text-sm font-medium leading-6 text-muted-foreground">
              {thread.lastMessageBody || "Conversation opened. No messages have been sent yet."}
            </p>

            <div className="flex flex-wrap gap-3 text-[11px] font-bold uppercase tracking-widest text-muted-foreground/60">
              <span className="flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/20 px-3 py-1.5">
                <CalendarDays size={13} />
                {formatDate(thread.date)} / {thread.slot}
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/20 px-3 py-1.5">
                <Phone size={13} />
                {thread.customerPhone || "No phone"}
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/20 px-3 py-1.5">
                <Sparkles size={13} />
                {formatCurrency(thread.totalPrice)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-end">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/45">
              {thread.lastMessageAt ? formatDate(thread.lastMessageAt) : "New chat"}
            </p>
            <span className="rounded-2xl bg-secondary/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-secondary transition-colors group-hover:bg-secondary group-hover:text-secondary-foreground">
              Open
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
