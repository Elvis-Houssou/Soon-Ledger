"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap, type Schemas } from "@/lib/api";
import { meKey } from "@/features/auth/queries";

export type Member = Schemas["MemberOut"];
export type Invitation = Schemas["InvitationOut"];
export type Role = Member["roles"][number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  decider: "Décideur",
  manager: "Manager",
  member: "Membre",
};
export const ROLES = Object.keys(ROLE_LABELS) as Role[];

const keys = {
  org: (id: string) => ["org", id] as const,
  members: (id: string) => ["org", id, "members"] as const,
  invitations: (id: string) => ["org", id, "invitations"] as const,
};
const path = (orgId: string) => ({ params: { path: { org_id: orgId } } });

export function useOrganization(orgId: string) {
  return useQuery({ queryKey: keys.org(orgId), queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}", path(orgId))) });
}

export function useMembers(orgId: string) {
  return useQuery({
    queryKey: keys.members(orgId),
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/members", path(orgId))),
  });
}

export function useInvitations(orgId: string, enabled: boolean) {
  return useQuery({
    queryKey: keys.invitations(orgId),
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/invitations", path(orgId))),
    enabled,
  });
}

type MemberPatch = { membershipId: string; roles?: Role[]; status?: Member["status"] };

/** Mise à jour optimiste : l'écran change tout de suite, et revient en arrière si l'API refuse. */
export function useUpdateMember(orgId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ membershipId, roles, status }: MemberPatch) =>
      unwrap(
        api.PATCH("/api/v1/orgs/{org_id}/members/{membership_id}", {
          params: { path: { org_id: orgId, membership_id: membershipId } },
          body: { roles, status },
        }),
      ),
    onMutate: async ({ membershipId, roles, status }) => {
      await queryClient.cancelQueries({ queryKey: keys.members(orgId) });
      const previous = queryClient.getQueryData<Member[]>(keys.members(orgId));
      queryClient.setQueryData<Member[]>(keys.members(orgId), (list) =>
        list?.map((m) =>
          m.membership_id === membershipId ? { ...m, roles: roles ?? m.roles, status: status ?? m.status } : m,
        ),
      );
      return { previous };
    },
    onError: (_error, _vars, context) => queryClient.setQueryData(keys.members(orgId), context?.previous),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: keys.members(orgId) });
      // Ses propres rôles ont pu changer : le menu et les droits affichés se mettent à jour.
      queryClient.invalidateQueries({ queryKey: meKey });
    },
  });
}

export function useInvite(orgId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { email: string; roles: Role[] }) =>
      unwrap(api.POST("/api/v1/orgs/{org_id}/invitations", { ...path(orgId), body })),
    onSuccess: (created) =>
      queryClient.setQueryData<Invitation[]>(keys.invitations(orgId), (list) => [created, ...(list ?? [])]),
  });
}

export function useRevokeInvitation(orgId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) =>
      unwrap(
        api.POST("/api/v1/orgs/{org_id}/invitations/{invitation_id}/revoke", {
          params: { path: { org_id: orgId, invitation_id: invitationId } },
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.invitations(orgId) }),
  });
}
