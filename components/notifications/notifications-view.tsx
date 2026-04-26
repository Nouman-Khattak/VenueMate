import Link from "next/link";

import { markNotificationReadAction } from "@/lib/actions/admin";
import { formatDate } from "@/lib/utils/format";
import type { NotificationItem } from "@/types";

import { StatusBadge } from "@/components/shared/status-badge";

interface NotificationsViewProps {
  notifications: NotificationItem[];
}

export function NotificationsView({ notifications }: NotificationsViewProps) {
  return (
    <div className="space-y-4">
      {notifications.map((notification) => (
        <article
          key={notification.id}
          className="rounded-[28px] border border-border/80 bg-surface p-5 shadow-soft"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-ink">{notification.title}</p>
              <p className="mt-2 text-sm text-ink/60">{notification.body}</p>
              <p className="mt-3 text-xs uppercase tracking-[0.2em] text-ink/40">
                {formatDate(notification.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge value={notification.read ? "active" : "pending"} />
              {notification.linkUrl ? (
                <Link
                  href={notification.linkUrl}
                  className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-ink"
                >
                  Open
                </Link>
              ) : null}
              {!notification.read ? (
                <form action={markNotificationReadAction}>
                  <input type="hidden" name="notificationId" value={notification.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-ink"
                  >
                    Mark read
                  </button>
                </form>
              ) : null}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
