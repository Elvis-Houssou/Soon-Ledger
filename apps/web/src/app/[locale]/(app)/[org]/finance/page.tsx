import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FinanceTabs } from "@/features/finance/components/bits";
import { FinancePage } from "@/features/finance/components/finance-page";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

// Titre dans la langue de l'URL (segment racine [locale], lu par next-intl).
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("finance") };
}

export default function Finance() {
  return (
    <>
      <FinanceTabs />
      <FinancePage />
    </>
  );
}
