"use client";

import { useTranslations } from "next-intl";
import { SOURCES, reminderParts } from "../queries";

/** « 30 minutes avant », « La veille », « 1 semaine avant ». */
export function useReminderLabel() {
  const t = useTranslations("meetings");
  return (minutes: number) => (minutes === 1440 ? t("dayBefore") : t(`before.${reminderParts(minutes).unit}`, { n: reminderParts(minutes).n }));
}

/** Source connue traduite ; une valeur libre s'affiche telle quelle. */
export function useSourceLabel() {
  const t = useTranslations("meetings.sources");
  return (source: string) => (SOURCES.includes(source) ? t(source) : source);
}
