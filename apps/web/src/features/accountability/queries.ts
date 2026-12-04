"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { intlLocale } from "@/i18n/client-locale";
import { api, unwrap, type Schemas } from "@/lib/api";

export type BreachItem = Schemas["BreachItem"];
export type BreachDetail = Schemas["BreachDetail"];
export type BreachStatus = Schemas["BreachStatus"];
export type Outcome = Schemas["Outcome"];
export type Suggestion = Schemas["Suggestion"];
export type Severity = Schemas["Severity"];
export type Rulebook = Schemas["RulebookOut"];
export type RulebookVersion = Schemas["VersionOut"];
export type Rule = Schemas["RuleOut"];
export type RuleIn = Schemas["RuleIn"];
export type PolicyOverview = Schemas["PolicyOverview"];
export type PolicySettings = Schemas["PolicySettings"];
export type Template = Schemas["Template"];
export type Consequence = Schemas["Consequence"];

export const OUTCOMES: Outcome[] = ["none", "warning", "interview", "improvement_plan", "fine"];
export const SEVERITIES: Severity[] = ["minor", "moderate", "major"];
export const TEMPLATES: Template[] = ["strict", "balanced", "flexible", "custom"];
export const CONSEQUENCES: Consequence[] = ["warning", "interview", "improvement_plan", "fine"];
/** Rôles qui constatent (miroir de l'API) ; seuls admin et décideur préparent le règlement. */
export const REPORTERS = ["admin", "decider", "manager"];
export const RULEBOOK_EDITORS = ["admin", "decider"];

const keys = {
  breaches: (org: string) => ["org", org, "breaches"] as const,
  breach: (org: string, id: string) => ["org", org, "breaches", id] as const,
  suggestions: (org: string) => ["org", org, "breaches", "suggestions"] as const,
  rulebook: (org: string) => ["org", org, "rulebook"] as const,
  policy: (org: string) => ["org", org, "policy"] as const,
};
const orgPath = (org: string) => ({ params: { path: { org_id: org } } });
const breachPath = (org: string, id: string) => ({ params: { path: { org_id: org, breach_id: id } } });
const versionPath = (org: string, id: string) => ({ params: { path: { org_id: org, version_id: id } } });

export function useBreaches(org: string) {
  return useQuery({ queryKey: keys.breaches(org), queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/breaches", orgPath(org))) });
}

export function useSuggestions(org: string, enabled: boolean) {
  return useQuery({
    queryKey: keys.suggestions(org),
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/breaches/suggestions", orgPath(org))),
    enabled,
  });
}

export function useBreach(org: string, id: string) {
  return useQuery({ queryKey: keys.breach(org, id), queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/breaches/{breach_id}", breachPath(org, id))) });
}

/** Chaque écriture renvoie le dossier complet : il remplace le cache, la liste et les suggestions se rechargent. */
function useStoreBreach(org: string) {
  const queryClient = useQueryClient();
  return (breach: BreachDetail) => {
    queryClient.setQueryData(keys.breach(org, breach.id), breach);
    queryClient.invalidateQueries({ queryKey: keys.breaches(org) });
  };
}

export function useReportBreach(org: string) {
  const store = useStoreBreach(org);
  return useMutation({
    mutationFn: (body: Schemas["BreachIn"]) => unwrap(api.POST("/api/v1/orgs/{org_id}/breaches", { ...orgPath(org), body })),
    onSuccess: store,
  });
}

export function useJustify(org: string, id: string) {
  const store = useStoreBreach(org);
  return useMutation({
    mutationFn: (body: Schemas["JustificationIn"]) =>
      unwrap(api.POST("/api/v1/orgs/{org_id}/breaches/{breach_id}/justifications", { ...breachPath(org, id), body })),
    onSuccess: store,
  });
}

export function useDecide(org: string, id: string) {
  const store = useStoreBreach(org);
  return useMutation({
    mutationFn: (body: { outcome: Outcome; reason: string }) =>
      unwrap(api.POST("/api/v1/orgs/{org_id}/breaches/{breach_id}/decisions", { ...breachPath(org, id), body })),
    onSuccess: store,
  });
}

export function useWithdraw(org: string, id: string) {
  const store = useStoreBreach(org);
  return useMutation({
    mutationFn: (reason: string) => unwrap(api.POST("/api/v1/orgs/{org_id}/breaches/{breach_id}/withdraw", { ...breachPath(org, id), body: { reason } })),
    onSuccess: store,
  });
}

export function useRulebook(org: string) {
  return useQuery({ queryKey: keys.rulebook(org), queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/rulebook", orgPath(org))) });
}

function useStoreRulebook(org: string) {
  const queryClient = useQueryClient();
  return (book: Rulebook) => queryClient.setQueryData(keys.rulebook(org), book);
}

export function useCreateDraft(org: string) {
  const store = useStoreRulebook(org);
  return useMutation({
    mutationFn: (source: "latest" | "emetis" | "empty") => unwrap(api.POST("/api/v1/orgs/{org_id}/rulebook/drafts", { ...orgPath(org), body: { source } })),
    onSuccess: store,
  });
}

export function useUpdateDraft(org: string) {
  const store = useStoreRulebook(org);
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: Schemas["DraftUpdate"] }) =>
      unwrap(api.PUT("/api/v1/orgs/{org_id}/rulebook/versions/{version_id}", { ...versionPath(org, id), body })),
    onSuccess: store,
  });
}

export function useDeleteDraft(org: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/api/v1/orgs/{org_id}/rulebook/versions/{version_id}", versionPath(org, id))),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.rulebook(org) }),
  });
}

export function usePublishDraft(org: string) {
  const store = useStoreRulebook(org);
  return useMutation({
    mutationFn: (id: string) => unwrap(api.POST("/api/v1/orgs/{org_id}/rulebook/versions/{version_id}/publish", versionPath(org, id))),
    onSuccess: store,
  });
}

export function usePolicy(org: string) {
  return useQuery({ queryKey: keys.policy(org), queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/policy", orgPath(org))) });
}

export function useChangePolicy(org: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: Schemas["PolicyIn"]) => unwrap(api.POST("/api/v1/orgs/{org_id}/policy", { ...orgPath(org), body })),
    onSuccess: (overview) => queryClient.setQueryData(keys.policy(org), overview),
  });
}

/** Règles groupées par catégorie, dans l'ordre d'apparition. */
export function byCategory<R extends { category: string }>(rules: R[]): [string, R[]][] {
  const groups = new Map<string, R[]>();
  for (const r of rules) groups.set(r.category, [...(groups.get(r.category) ?? []), r]);
  return [...groups];
}

/** « 5 000 » / « 5,000 » ; l'unité (FCFA) vient des messages. */
export function formatAmount(n: number): string {
  return new Intl.NumberFormat(intlLocale()).format(n);
}

/** Heures restantes avant l'échéance de justification (négatif : délai passé). */
export function hoursLeft(iso: string, now = Date.now()): number {
  return (new Date(iso).getTime() - now) / 3_600_000;
}
