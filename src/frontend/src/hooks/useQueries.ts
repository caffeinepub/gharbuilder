import { Principal } from "@dfinity/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ProjectCategory,
  ProjectListing,
  ProjectStatus,
  Quote,
} from "../backend";
import { useActor } from "./useActor";

// ─── Project Hooks ────────────────────────────────────────────────────────────

export function useGetProjectListings() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProjectListing[]>({
    queryKey: ["projectListings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProjectListings();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetProject(projectId: bigint | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<[import("../backend").Project, Quote[]]>({
    queryKey: ["project", projectId?.toString()],
    queryFn: async () => {
      if (!actor || projectId === undefined) throw new Error("No project ID");
      return actor.getProject(projectId);
    },
    enabled: !!actor && !actorFetching && projectId !== undefined,
  });
}

export function useCreateProject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      title: string;
      description: string;
      location: string;
      budgetRange: [bigint, bigint];
      category: ProjectCategory;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createProject(
        data.title,
        data.description,
        data.location,
        data.budgetRange,
        data.category,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projectListings"] });
      queryClient.invalidateQueries({ queryKey: ["myProjects"] });
    },
  });
}

export function useEditProject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      projectId: bigint;
      title: string;
      description: string;
      location: string;
      budgetRange: [bigint, bigint];
      category: ProjectCategory;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.editProject(
        data.projectId,
        data.title,
        data.description,
        data.location,
        data.budgetRange,
        data.category,
      );
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["projectListings"] });
      queryClient.invalidateQueries({ queryKey: ["myProjects"] });
      queryClient.invalidateQueries({
        queryKey: ["project", vars.projectId.toString()],
      });
    },
  });
}

export function useDeleteProject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteProject(projectId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projectListings"] });
      queryClient.invalidateQueries({ queryKey: ["myProjects"] });
    },
  });
}

export function useGetMyProjects(clientPrincipal: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProjectListing[]>({
    queryKey: ["myProjects", clientPrincipal],
    queryFn: async () => {
      if (!actor || !clientPrincipal) return [];
      return actor.filterProjectsByClient(Principal.fromText(clientPrincipal));
    },
    enabled: !!actor && !actorFetching && !!clientPrincipal,
  });
}

export function useFilterProjectsByStatus(status: ProjectStatus | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProjectListing[]>({
    queryKey: ["projectsByStatus", status],
    queryFn: async () => {
      if (!actor || !status) return [];
      return actor.filterProjectsByStatus(status);
    },
    enabled: !!actor && !actorFetching && !!status,
  });
}

// ─── Quote Hooks ──────────────────────────────────────────────────────────────

export function useSubmitQuote() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      projectId: bigint;
      price: bigint;
      durationDays: bigint;
      message: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.submitQuote(
        data.projectId,
        data.price,
        data.durationDays,
        data.message,
      );
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["project", vars.projectId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["myQuotes"] });
    },
  });
}

export function useRespondToQuote() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      projectId: bigint;
      quoteId: bigint;
      accept: boolean;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.respondToQuote(data.projectId, data.quoteId, data.accept);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["project", vars.projectId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["projectListings"] });
    },
  });
}

export function useGetMyQuotes(senderPrincipal: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Quote[]>({
    queryKey: ["myQuotes", senderPrincipal],
    queryFn: async () => {
      if (!actor || !senderPrincipal) return [];
      return actor.filterQuotesBySender(Principal.fromText(senderPrincipal));
    },
    enabled: !!actor && !actorFetching && !!senderPrincipal,
  });
}
