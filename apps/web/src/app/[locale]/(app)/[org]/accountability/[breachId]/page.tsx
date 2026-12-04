import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BreachDetail } from "@/features/accountability/components/breach-detail";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

// Titre dans la langue de l'URL (segment racine [locale], lu par next-intl).
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("breach") };
}

export default async function BreachPage({ params }: { params: Promise<{ breachId: string }> }) {
  const { breachId } = await params;
  return <BreachDetail breachId={breachId} />;
}
