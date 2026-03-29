import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { NotificationType } from "../backend";
import type { AppNotification } from "../backend";
import {
  useGetNotifications,
  useMarkNotificationRead,
} from "../hooks/useNotifications";

const notifConfig: Record<string, { icon: string; label: string }> = {
  [NotificationType.newQuoteReceived]: { icon: "💰", label: "New Quote" },
  [NotificationType.quoteAccepted]: { icon: "✅", label: "Quote Accepted" },
  [NotificationType.quoteRejected]: { icon: "❌", label: "Quote Rejected" },
  [NotificationType.projectStatusChanged]: {
    icon: "🏗️",
    label: "Project Update",
  },
  [NotificationType.newMessage]: { icon: "💬", label: "New Message" },
};

function NotificationCard({
  notif,
  onMarkRead,
}: {
  notif: AppNotification;
  onMarkRead: (id: bigint) => void;
}) {
  const navigate = useNavigate();
  const config = notifConfig[notif.notificationType] || {
    icon: "🔔",
    label: "Notification",
  };

  const handleClick = () => {
    if (!notif.isRead) {
      onMarkRead(notif.id);
    }
    // Navigate based on type
    if (notif.notificationType === NotificationType.newMessage) {
      navigate({ to: "/messages" });
    } else if (
      notif.notificationType === NotificationType.newQuoteReceived ||
      notif.notificationType === NotificationType.projectStatusChanged
    ) {
      navigate({ to: "/my-projects" });
    } else if (
      notif.notificationType === NotificationType.quoteAccepted ||
      notif.notificationType === NotificationType.quoteRejected
    ) {
      navigate({ to: "/my-quotes" });
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`w-full flex items-start gap-4 p-4 rounded-xl border text-left transition-all duration-200 hover:border-purple-700/50 ${
        notif.isRead
          ? "glass-card opacity-70"
          : "bg-purple-700/10 border-purple-700/30"
      }`}
    >
      <span className="text-2xl shrink-0 mt-0.5">{config.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-purple-400">
            {config.label}
          </span>
          {!notif.isRead && (
            <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
          )}
        </div>
        <p
          className={`text-sm leading-snug ${notif.isRead ? "text-muted-foreground" : "text-foreground"}`}
        >
          {notif.message}
        </p>
        <p className="text-xs text-muted-foreground mt-1.5">
          {formatDistanceToNow(new Date(Number(notif.createdAt) / 1_000_000), {
            addSuffix: true,
          })}
        </p>
      </div>
    </button>
  );
}

export default function Notifications() {
  const { data: notifications = [], isLoading } = useGetNotifications();
  const { mutateAsync: markRead } = useMarkNotificationRead();

  const unread = notifications.filter((n) => !n.isRead);
  const sorted = [...notifications].sort(
    (a, b) => Number(b.createdAt) - Number(a.createdAt),
  );

  const handleMarkRead = async (id: bigint) => {
    try {
      await markRead(id);
    } catch {
      toast.error("Failed to mark notification as read");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await Promise.all(unread.map((n) => markRead(n.id)));
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">
            <span className="gradient-text">Notifications</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            {unread.length > 0
              ? `${unread.length} unread notification${unread.length !== 1 ? "s" : ""}`
              : "All caught up!"}
          </p>
        </div>
        {unread.length > 0 && (
          <Button
            onClick={handleMarkAllRead}
            variant="outline"
            size="sm"
            className="border-purple-700/30 hover:bg-purple-700/20 text-purple-300 flex items-center gap-2"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl bg-purple-700/10" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-purple-700/20 flex items-center justify-center mb-4">
            <Bell className="w-8 h-8 text-purple-400" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-2">
            No notifications
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs">
            You'll be notified here when you receive quotes, messages, or
            project updates.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map((notif) => (
            <NotificationCard
              key={notif.id.toString()}
              notif={notif}
              onMarkRead={handleMarkRead}
            />
          ))}
        </div>
      )}
    </div>
  );
}
