import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SettingsTabs } from "@/components/layout/settings-tabs";
import { PolicySettings } from "@/features/accountability/components/policy-settings";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

// Titre dans la langue de l'URL (segment racine [locale], lu par next-intl).
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("accountabilitySettings") };
}

export default function AccountabilitySettings() {
  return (
    <>
      <SettingsTabs />
      <PolicySettings />
    </>
  );
}
