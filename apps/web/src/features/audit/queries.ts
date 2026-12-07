"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api, unwrap, type Schemas } from "@/lib/api";

export type AuditEvent = Schemas["AuditEventOut"];
export type AuditFilters = { start?: string; end?: string; actor?: string; category?: string };

/** Familles d'actions (préfixe avant le point), dans l'ordre du filtre. */
export const CATEGORIES = ["task", "project", "meeting", "breach", "rulebook", "policy", "finance", "membership", "invitation", "organization"] as const;

const clean = (f: AuditFilters) => Object.fromEntries(Object.entries(f).filter(([, v]) => v)) as AuditFilters;

export function useAudit(orgId: string, filters: AuditFilters) {
  return useInfiniteQuery({
    queryKey: ["org", orgId, "audit", clean(filters)],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      unwrap(api.GET("/api/v1/orgs/{org_id}/audit", { params: { path: { org_id: orgId }, query: { ...clean(filters), cursor: pageParam } } })),
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
}

export function useAuditIntegrity(orgId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["org", orgId, "audit", "integrity"],
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/audit/integrity", { params: { path: { org_id: orgId } } })),
    enabled,
  });
}

export function exportUrl(orgId: string, filters: AuditFilters) {
  return `/api/v1/orgs/${orgId}/audit/export.csv?${new URLSearchParams(clean(filters) as Record<string, string>)}`;
}
