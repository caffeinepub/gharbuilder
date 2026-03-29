import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AppNotification } from "../backend";
import { useActor } from "./useActor";

export function useGetNotifications() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<AppNotification[]>({
    queryKey: ["notifications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyNotifications();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 8000,
  });
}

export function useMarkNotificationRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.markNotificationRead(notificationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useUnreadCount() {
  const { data: notifications } = useGetNotifications();
  return notifications?.filter((n) => !n.isRead).length ?? 0;
}
