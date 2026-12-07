"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap, type Schemas } from "@/lib/api";

export type Notification = Schemas["NotificationOut"];
export type NotificationKind = Notification["kind"];

const key = (org: string) => ["org", org, "notifications"] as const;
const orgPath = (org: string) => ({ params: { path: { org_id: org } } });

/** shortcut: sondage toutes les 30 s ; passer au SSE/WebSocket si le délai gêne. */
export function useNotifications(org: string) {
  return useQuery({
    queryKey: key(org),
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/notifications", orgPath(org))),
    refetchInterval: 30_000,
  });
}

export function useMarkRead(org: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.POST("/api/v1/orgs/{org_id}/notifications/{notification_id}/read", { params: { path: { org_id: org, notification_id: id } } })),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key(org) }),
  });
}

export function useMarkAllRead(org: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => unwrap(api.POST("/api/v1/orgs/{org_id}/notifications/read-all", orgPath(org))),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key(org) }),
  });
}

/** Lien vers la tâche ou le dossier concerné. */
const PATHS: Record<string, string> = { breach: "accountability", meeting: "meetings" };
// Une réunion s'ouvre sur la page des réunions (pas de page par réunion).
export const notificationHref = (slug: string, n: Notification) =>
  n.subject_type === "meeting" ? `/${slug}/meetings` : `/${slug}/${PATHS[n.subject_type] ?? "tasks"}/${n.subject_id}`;
