"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap, type Schemas } from "@/lib/api";

export type FinanceSettings = Schemas["FinanceSettingsOut"];
export type FinanceSettingsIn = Schemas["FinanceSettingsIn"];
export type Overflow = Schemas["Overflow"];
export type FinancialEvent = Schemas["EventOut"];
export type EventKind = Schemas["EventKind"];
export type MonthSummary = Schemas["MonthOut"];
export type Line = Schemas["LineOut"];
export type EventIn = Schemas["EventIn"];

export const OVERFLOWS: Overflow[] = ["next_month", "debt", "dropped"];
export const EVENT_KINDS: EventKind[] = ["fine_due", "recovery", "correction", "cancellation"];
/** Rôles qui enregistrent les écritures et clôturent (miroir de l'API). */
export const TREASURERS = ["admin", "decider"];

const keys = {
  root: (org: string) => ["org", org, "finance"] as const,
  settings: (org: string) => ["org", org, "finance", "settings"] as const,
  events: (org: string) => ["org", org, "finance", "events"] as const,
  month: (org: string, month: string) => ["org", org, "finance", "months", month] as const,
};
const orgPath = (org: string) => ({ params: { path: { org_id: org } } });
const monthPath = (org: string, month: string) => ({ params: { path: { org_id: org, month } } });

export function useFinanceSettings(org: string) {
  return useQuery({
    queryKey: keys.settings(org),
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/finance/settings", orgPath(org))),
  });
}

export function useFinanceEvents(org: string, enabled = true) {
  return useQuery({
    queryKey: keys.events(org),
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/finance/events", orgPath(org))),
    enabled,
  });
}

export function useMonth(org: string, month: string, enabled = true) {
  return useQuery({
    queryKey: keys.month(org, month),
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/finance/months/{month}", monthPath(org, month))),
    enabled,
  });
}

/** Toute écriture change le journal et les récapitulatifs : on recharge le module entier. */
function useRefresh(org: string) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: keys.root(org) });
}

export function useRecordEvent(org: string) {
  const refresh = useRefresh(org);
  return useMutation({
    // La clé est fixée par le formulaire : un double envoi ne crée jamais deux écritures.
    mutationFn: ({ body, key }: { body: EventIn; key: string }) =>
      unwrap(
        api.POST("/api/v1/orgs/{org_id}/finance/events", {
          params: { path: { org_id: org }, header: { "idempotency-key": key } },
          body,
        }),
      ),
    onSuccess: refresh,
  });
}

export function useCloseMonth(org: string) {
  const refresh = useRefresh(org);
  return useMutation({
    mutationFn: (month: string) => unwrap(api.POST("/api/v1/orgs/{org_id}/finance/months/{month}/close", monthPath(org, month))),
    onSuccess: refresh,
  });
}

export function useChangeFinanceSettings(org: string) {
  const refresh = useRefresh(org);
  return useMutation({
    mutationFn: (body: FinanceSettingsIn) => unwrap(api.PUT("/api/v1/orgs/{org_id}/finance/settings", { ...orgPath(org), body })),
    onSuccess: refresh,
  });
}

export function useSetFinanceEnabled(org: string) {
  const refresh = useRefresh(org);
  return useMutation({
    mutationFn: (enabled: boolean) =>
      enabled
        ? unwrap(api.POST("/api/v1/orgs/{org_id}/finance/enable", { ...orgPath(org), body: { accept_terms: true } }))
        : unwrap(api.POST("/api/v1/orgs/{org_id}/finance/disable", orgPath(org))),
    onSuccess: refresh,
  });
}

export function useOpeningBalances(org: string) {
  const refresh = useRefresh(org);
  return useMutation({
    mutationFn: (body: Schemas["OpeningIn"]) =>
      unwrap(api.POST("/api/v1/orgs/{org_id}/finance/opening-balances", { ...orgPath(org), body })),
    onSuccess: refresh,
  });
}

/** « 2026-12 » ; décalage en mois, sans fuseau (on ne manipule que l'année et le mois). */
export function monthKey(iso: string, delta = 0): string {
  const [y, m] = iso.split("-").map(Number);
  const total = y * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
}

export const sumLines = (lines: Line[], key: keyof Omit<Line, "person_id">) => lines.reduce((s, l) => s + l[key], 0);
