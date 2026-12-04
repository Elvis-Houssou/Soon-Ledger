import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SettingsTabs } from "@/components/layout/settings-tabs";
import { MembersPage } from "@/features/organizations/components/members-page";

// L'espace connecté se rend dans le navigateur : les cookies de session ne partent que vers /api
// (ADR 003, 004), le serveur Next ne connaît donc pas l'utilisateur et ne peut rien pré-rendre ici.
export const instant = false;

// Titre dans la langue de l'URL (segment racine [locale], lu par next-intl).
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("members") };
}

export default function Members() {
  return (
    <>
      <SettingsTabs />
      <MembersPage />
    </>
  );
}
