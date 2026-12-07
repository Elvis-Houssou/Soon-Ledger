"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap, type Schemas } from "@/lib/api";
import { intlLocale } from "@/i18n/client-locale";

export type Meeting = Schemas["MeetingOut"];
export type MeetingIn = Schemas["MeetingIn"];
export type Recap = Schemas["RecapOut"];
export type RecapIn = Schemas["RecapIn"];
export type Meetings = Schemas["MeetingsOut"];

/** Rôles qui planifient et modifient les réunions (miroir de l'API). */
export const ORGANIZERS = ["admin", "manager"];
/** Rappels proposés, en minutes avant le début. */
export const REMINDERS = [10, 15, 30, 60, 120, 1440, 2880, 10080];
export const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240];
export const SOURCES = ["google_meet", "zoom", "teams", "fireflies", "otter", "other"];
export const MAX_REMINDERS = 3;
export const SUMMARY_MAX = 50_000;

const key = (org: string) => ["org", org, "meetings"] as const;
const orgPath = (org: string) => ({ params: { path: { org_id: org } } });

export function useMeetings(org: string) {
  return useQuery({ queryKey: key(org), queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/meetings", orgPath(org))) });
}

/** Chaque écriture renvoie la vue complète : on la pose directement dans le cache. */
function useWrite<V>(org: string, fn: (v: V) => Promise<Meetings | undefined>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (data) => (data ? queryClient.setQueryData(key(org), data) : queryClient.invalidateQueries({ queryKey: key(org) })),
  });
}

export function useSaveMeeting(org: string) {
  return useWrite(org, ({ id, body }: { id?: string; body: MeetingIn }) =>
    id
      ? unwrap(api.PUT("/api/v1/orgs/{org_id}/meetings/{meeting_id}", { params: { path: { org_id: org, meeting_id: id } }, body }))
      : unwrap(api.POST("/api/v1/orgs/{org_id}/meetings", { ...orgPath(org), body })),
  );
}

export function useSaveRecap(org: string) {
  return useWrite(org, ({ id, body }: { id?: string; body: RecapIn }) =>
    id
      ? unwrap(api.PUT("/api/v1/orgs/{org_id}/meetings/recaps/{recap_id}", { params: { path: { org_id: org, recap_id: id } }, body }))
      : unwrap(api.POST("/api/v1/orgs/{org_id}/meetings/recaps", { ...orgPath(org), body })),
  );
}

export function useDeleteRecap(org: string) {
  return useWrite(org, async (id: string) => {
    await unwrap(api.DELETE("/api/v1/orgs/{org_id}/meetings/recaps/{recap_id}", { params: { path: { org_id: org, recap_id: id } } }));
    return undefined;
  });
}

/** Champs modifiables d'une réunion (pour un PUT complet, ex. l'interrupteur « Active »). */
export const meetingInput = (m: Meeting): MeetingIn => ({
  title: m.title,
  description: m.description,
  weekdays: m.weekdays,
  on_date: m.on_date,
  start_time: m.start_time,
  duration_minutes: m.duration_minutes,
  location: m.location,
  reminders: m.reminders,
  active: m.active,
});

// --- Dates à l'heure de l'organisation ---------------------------------------------
// Les jours sont des chaînes AAAA-MM-JJ calculées en UTC : aucun décalage du navigateur ne s'y glisse.

/** Date du jour dans le fuseau de l'organisation. */
export const todayIn = (tz: string, now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(now);
export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
/** 1 = lundi … 7 = dimanche, comme l'API. */
export const isoWeekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay() || 7;
export const mondayOf = (day: string) => addDays(day, 1 - isoWeekday(day));

const meetsOn = (m: Pick<Meeting, "weekdays" | "on_date">, day: string) => (m.on_date ? m.on_date === day : (m.weekdays ?? []).includes(isoWeekday(day)));

/** Jours de réunion entre `from` et `to` inclus. */
export function meetingDays(m: Pick<Meeting, "weekdays" | "on_date">, from: string, to: string): string[] {
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) if (meetsOn(m, d)) days.push(d);
  return days;
}

/** Les `count` prochaines dates à partir d'aujourd'hui (aperçu du panneau de planification). */
export function nextDays(m: Pick<Meeting, "weekdays" | "on_date">, today: string, count = 3): string[] {
  if (m.on_date) return m.on_date >= today ? [m.on_date] : [];
  return (m.weekdays ?? []).length ? meetingDays(m, today, addDays(today, 7 * count)).slice(0, count) : [];
}

/** « jeu. 10 déc. » */
export const shortDay = (day: string) =>
  new Intl.DateTimeFormat(intlLocale(), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
/** « décembre 2026 » */
export const monthLabel = (day: string) => new Intl.DateTimeFormat(intlLocale(), { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
/** « 10:00 » (l'API renvoie « 10:00:00 »). */
export const hhmm = (time: string) => time.slice(0, 5);
/** Date et heure d'un instant, lues dans le fuseau de l'organisation. */
export const zonedDay = (iso: string, tz: string) => todayIn(tz, new Date(iso));

/** Un lieu qui ressemble à un lien devient un bouton « Rejoindre ». */
export function joinHref(location: string): string | null {
  const s = location.trim();
  if (/^https?:\/\/\S+$/i.test(s)) return s;
  return /^[\w-]+(\.[\w-]+)+\/\S*$/.test(s) ? `https://${s}` : null;
}

/** Plus grande unité entière : 1440 → { n: 1, unit: "day" } ; 90 → { n: 90, unit: "minute" }. */
export function reminderParts(minutes: number): { n: number; unit: "minute" | "hour" | "day" | "week" } {
  if (minutes % 10080 === 0) return { n: minutes / 10080, unit: "week" };
  if (minutes % 1440 === 0) return { n: minutes / 1440, unit: "day" };
  if (minutes % 60 === 0) return { n: minutes / 60, unit: "hour" };
  return { n: minutes, unit: "minute" };
}
