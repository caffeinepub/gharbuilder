import type { Principal } from "@dfinity/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProjectListing, UserProfile } from "../backend";
import { useActor } from "./useActor";

export function useGetPlatformStats() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<{
    totalProjects: bigint;
    totalQuotes: bigint;
    totalUsers: bigint;
  }>({
    queryKey: ["platformStats"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.adminGetPlatformStats();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAllUsers() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<[Principal, UserProfile][]>({
    queryKey: ["allUsers"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.adminGetAllUsers() as Promise<[Principal, UserProfile][]>;
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAllProjectsAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProjectListing[]>({
    queryKey: ["allProjectsAdmin"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.adminGetAllProjects();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useActivateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error("Actor not available");
      return actor.adminActivateUser(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allUsers"] });
    },
  });
}

export function useDeactivateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error("Actor not available");
      return actor.adminDeactivateUser(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allUsers"] });
    },
  });
}

export function useAdminDeleteProject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.adminDeleteProject(projectId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allProjectsAdmin"] });
      queryClient.invalidateQueries({ queryKey: ["projectListings"] });
    },
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ["isCallerAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
  });
}
