import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FinanceTabs } from "@/features/finance/components/bits";
import { JournalPage } from "@/features/finance/components/journal-page";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

// Titre dans la langue de l'URL (segment racine [locale], lu par next-intl).
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("financeJournal") };
}

export default function FinanceJournal() {
  return (
    <>
      <FinanceTabs />
      <JournalPage />
    </>
  );
}
