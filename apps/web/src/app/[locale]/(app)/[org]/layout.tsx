import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";

// L'espace connecté se rend dans le navigateur : les cookies de session ne partent que vers /api
// (ADR 003, 004), le serveur Next ne connaît donc pas l'utilisateur et ne peut rien pré-rendre ici.
export const instant = false;

export default function OrganizationLayout({ children }: LayoutProps<"/[locale]/[org]">) {
  return (
    <Suspense>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
