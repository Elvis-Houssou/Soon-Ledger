"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, api, unwrap, type Schemas } from "@/lib/api";
import { useRouter } from "@/i18n/navigation";

export type Me = Schemas["MeOut"];
export const meKey = ["me"] as const;

/** Qui est connecté. `null` = pas de session (le refresh a déjà été tenté par le client API). */
export function useMe() {
  return useQuery({
    queryKey: meKey,
    queryFn: async (): Promise<Me | null> => {
      try {
        return await unwrap(api.GET("/api/v1/auth/me"));
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    staleTime: 60_000,
  });
}

export function activeMembership(me: Me) {
  return me.memberships.find((m) => m.organization_id === me.active_organization_id) ?? null;
}

/** Après connexion : vers l'espace de l'organisation active. */
export function useEnterApp() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return async () => {
    const me = await queryClient.fetchQuery({
      queryKey: meKey,
      queryFn: () => unwrap(api.GET("/api/v1/auth/me")),
      staleTime: 0,
    });
    const active = me && activeMembership(me);
    router.replace(active ? `/${active.organization_slug}` : "/login");
  };
}

export function useSwitchOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (organizationId: string) =>
      unwrap(
        api.POST("/api/v1/auth/switch-organization", {
          body: { organization_id: organizationId },
        }),
      ),
    // Nouveau JWT = nouvelle organisation active : toutes les données en cache sont périmées.
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

export function useLogout(redirectTo = "/login") {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (everywhere: boolean) =>
      unwrap(api.POST(everywhere ? "/api/v1/auth/logout-all" : "/api/v1/auth/logout")),
    onSettled: () => {
      queryClient.clear();
      router.replace(redirectTo);
    },
  });
}

/** URL de départ du flux Google (redirection complète du navigateur, pas un appel fetch). */
export function googleStartUrl(params: Record<string, string | boolean | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  return `/api/v1/auth/google/start?${query}`;
}
