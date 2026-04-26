"use client";

import { FormEvent, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ArrowLeft, CalendarDays, Loader2, Send, UserRound } from "lucide-react";
import Link from "next/link";

import { StatusBadge } from "@/components/shared/status-badge";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { BookingChatMessage, BookingChatThread } from "@/types";

interface BookingChatPanelProps {
  thread: BookingChatThread;
  currentUserId: string;
}

function mergeMessages(messages: BookingChatMessage[], next: BookingChatMessage) {
  const exists = messages.some((message) => message.id === next.id);
  const merged = exists
    ? messages.map((message) => (message.id === next.id ? next : message))
    : [...messages, next];

  return merged.sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime());
}

function mapRealtimeMessage(row: any): BookingChatMessage {
  return {
    id: row.id,
    threadId: row.thread_id,
    senderId: row.sender_id,
    body: row.body,
    readAt: row.read_at,
    createdAt: row.created_at
  };
}

export function BookingChatPanel({ thread, currentUserId }: BookingChatPanelProps) {
  const [messages, setMessages] = useState<BookingChatMessage[]>(thread.messages || []);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  useEffect(() => {
    supabase.rpc("mark_booking_chat_read", { target_thread_id: thread.id });

    const channel = supabase
      .channel(`booking-chat:${thread.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "booking_chat_messages",
          filter: `thread_id=eq.${thread.id}`
        },
        (payload) => {
          const next = mapRealtimeMessage(payload.new);
          setMessages((current) => mergeMessages(current, next));
          if (next.senderId !== currentUserId) {
            supabase.rpc("mark_booking_chat_read", { target_thread_id: thread.id });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUserId, supabase, thread.id]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || isPending) return;

    setError(null);
    startTransition(async () => {
      const { data, error: rpcError } = await supabase.rpc("send_booking_chat_message", {
        target_thread_id: thread.id,
        message_body: body
      });

      if (rpcError) {
        setError(rpcError.message);
        return;
      }

      setDraft("");

      if (data) {
        const { data: message } = await supabase
          .from("booking_chat_messages")
          .select("*")
          .eq("id", data)
          .single();

        if (message) {
          setMessages((current) => mergeMessages(current, mapRealtimeMessage(message)));
        }
      }
    });
  };

  return (
    <div className="grid min-h-[calc(100vh-12rem)] gap-6 xl:grid-cols-[360px_1fr]">
      <aside className="rounded-[2rem] border border-border/60 bg-card p-6 shadow-elegant">
        <Link href="/messages" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-secondary">
          <ArrowLeft size={14} />
          Inbox
        </Link>

        <div className="mt-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
            <UserRound size={28} strokeWidth={1.6} />
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-bodoni text-3xl font-bold text-foreground">{thread.customerName}</h2>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
              {thread.customerPhone || "No phone recorded"}
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <StatusBadge value={thread.paymentStatus} />
          <div className="rounded-2xl border border-border/50 bg-muted/20 p-4">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/45">Booking</p>
            <p className="mt-2 text-sm font-bold text-foreground">{thread.venueName}</p>
            <p className="text-sm font-medium text-muted-foreground">{thread.hallName}</p>
          </div>
          <div className="rounded-2xl border border-border/50 bg-muted/20 p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-foreground">
              <CalendarDays size={16} className="text-secondary" />
              {formatDate(thread.date)} / {thread.slot}
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
              {thread.eventType || "Event"} / {formatCurrency(thread.totalPrice)}
            </p>
          </div>
        </div>
      </aside>

      <section className="flex min-h-[640px] flex-col overflow-hidden rounded-[2rem] border border-border/60 bg-card shadow-elegant">
        <div className="border-b border-border/50 bg-muted/20 px-6 py-5">
          <p className="text-[10px] font-black uppercase tracking-[0.24em] text-secondary/70">Booking conversation</p>
          <h1 className="mt-1 font-bodoni text-3xl font-bold text-foreground">Customer coordination</h1>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-gradient-to-b from-muted/20 to-background p-6">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
              <div className="rounded-3xl border border-dashed border-border/70 bg-card px-8 py-7">
                <p className="font-bodoni text-2xl font-bold text-foreground">No messages yet</p>
                <p className="mt-2 max-w-sm text-sm font-medium leading-6 text-muted-foreground">
                  Send the first reply once the customer opens the chat from their booking.
                </p>
              </div>
            </div>
          ) : (
            messages.map((message) => {
              const isMine = message.senderId === currentUserId;

              return (
                <div key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[78%] rounded-[1.35rem] px-5 py-3 shadow-sm ${
                      isMine
                        ? "rounded-br-md bg-secondary text-secondary-foreground"
                        : "rounded-bl-md border border-border/60 bg-card text-foreground"
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-sm font-medium leading-6">{message.body}</p>
                    <p className={`mt-2 text-[10px] font-bold uppercase tracking-widest ${isMine ? "text-secondary-foreground/55" : "text-muted-foreground/45"}`}>
                      {new Date(message.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSubmit} className="border-t border-border/50 bg-card p-4">
          {error ? (
            <p className="mb-3 rounded-2xl bg-destructive/10 px-4 py-2 text-xs font-bold text-destructive">{error}</p>
          ) : null}
          <div className="flex items-end gap-3">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={2}
              maxLength={2000}
              placeholder="Write a message..."
              className="min-h-12 flex-1 resize-none rounded-2xl border border-border/60 bg-background px-4 py-3 text-sm font-medium text-foreground outline-none transition focus:border-secondary/50 focus:ring-4 focus:ring-secondary/10"
            />
            <button
              type="submit"
              disabled={isPending || draft.trim().length === 0}
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground shadow-lg shadow-secondary/20 transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              {isPending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
