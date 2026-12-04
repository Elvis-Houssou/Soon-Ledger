import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { InvitationAccept } from "@/features/auth/components/invitation-accept";

// Titre dans la langue de l'URL (segment racine [locale], lu par next-intl).
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("invitation"), referrer: "no-referrer" };
}

export default function InvitationPage() {
  return (
    <Suspense>
      <InvitationAccept />
    </Suspense>
  );
}
