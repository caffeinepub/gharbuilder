import type { Principal } from "@dfinity/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ConversationSummary, MessageThread } from "../backend";
import { useActor } from "./useActor";

export function useGetConversations() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ConversationSummary[]>({
    queryKey: ["conversations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getConversationSummaries();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 5000,
  });
}

export function useGetMessageThread(conversationId: bigint | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<MessageThread | null>({
    queryKey: ["messageThread", conversationId?.toString()],
    queryFn: async () => {
      if (!actor || conversationId === undefined) return null;
      return actor.getMessageThread(conversationId);
    },
    enabled: !!actor && !actorFetching && conversationId !== undefined,
    refetchInterval: 3000,
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      receiver: Principal;
      text: string;
      conversationId: bigint | null;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.sendMessage(data.receiver, data.text, data.conversationId);
    },
    onSuccess: (newConvId, vars) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      if (vars.conversationId !== null) {
        queryClient.invalidateQueries({
          queryKey: ["messageThread", vars.conversationId.toString()],
        });
      } else {
        queryClient.invalidateQueries({
          queryKey: ["messageThread", newConvId.toString()],
        });
      }
    },
  });
}
