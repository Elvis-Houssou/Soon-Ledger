import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SettingsTabs } from "@/components/layout/settings-tabs";
import { GeneralSettings } from "@/features/organizations/components/general-settings";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("generalSettings") };
}

export default function GeneralSettingsRoute() {
  return (
    <>
      <SettingsTabs />
      <GeneralSettings />
    </>
  );
}
