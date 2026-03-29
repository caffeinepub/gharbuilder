import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { Bell } from "lucide-react";
import { useState } from "react";
import { NotificationType } from "../../backend";
import type { AppNotification } from "../../backend";
import {
  useGetNotifications,
  useMarkNotificationRead,
} from "../../hooks/useNotifications";

const notifIcons: Record<string, string> = {
  [NotificationType.newQuoteReceived]: "💰",
  [NotificationType.quoteAccepted]: "✅",
  [NotificationType.quoteRejected]: "❌",
  [NotificationType.projectStatusChanged]: "🏗️",
  [NotificationType.newMessage]: "💬",
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { data: notifications = [] } = useGetNotifications();
  const { mutate: markRead } = useMarkNotificationRead();

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const recent = [...notifications]
    .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
    .slice(0, 8);

  const handleNotifClick = (notif: AppNotification) => {
    if (!notif.isRead) {
      markRead(notif.id);
    }
    setOpen(false);
    navigate({ to: "/notifications" });
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(!open)}
        className="relative text-muted-foreground hover:text-foreground hover:bg-purple-700/20"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-purple-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            role="button"
            tabIndex={-1}
            aria-label="Close notifications"
          />
          <div className="absolute right-0 top-12 z-50 w-80 bg-[#0f0a1a] border border-purple-700/30 rounded-2xl shadow-purple-md overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-purple-700/20">
              <span className="font-display font-semibold text-sm">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="text-xs text-purple-400">
                  {unreadCount} unread
                </span>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto scrollbar-thin">
              {recent.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  No notifications yet
                </div>
              ) : (
                recent.map((notif) => (
                  <button
                    type="button"
                    key={notif.id.toString()}
                    onClick={() => handleNotifClick(notif)}
                    className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-purple-700/10 transition-colors text-left border-b border-purple-700/10 last:border-0 ${
                      !notif.isRead ? "bg-purple-700/5" : ""
                    }`}
                  >
                    <span className="text-lg shrink-0 mt-0.5">
                      {notifIcons[notif.notificationType] || "🔔"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm leading-snug ${!notif.isRead ? "text-foreground" : "text-muted-foreground"}`}
                      >
                        {notif.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(
                          new Date(Number(notif.createdAt) / 1_000_000),
                          { addSuffix: true },
                        )}
                      </p>
                    </div>
                    {!notif.isRead && (
                      <div className="w-2 h-2 rounded-full bg-purple-500 shrink-0 mt-1.5" />
                    )}
                  </button>
                ))
              )}
            </div>

            <div className="px-4 py-3 border-t border-purple-700/20">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate({ to: "/notifications" });
                }}
                className="text-sm text-purple-400 hover:text-purple-300 transition-colors w-full text-center"
              >
                View all notifications
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
