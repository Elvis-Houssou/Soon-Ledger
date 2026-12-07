import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuditPage } from "@/features/audit/components/audit-page";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("audit") };
}

export default function Audit() {
  return <AuditPage />;
}
