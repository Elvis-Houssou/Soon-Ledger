import type { Metadata } from "next";
import { MembersPage } from "@/features/organizations/components/members-page";

// L'espace connecté se rend dans le navigateur : les cookies de session ne partent que vers /api
// (ADR 003, 004), le serveur Next ne connaît donc pas l'utilisateur et ne peut rien pré-rendre ici.
export const instant = false;

export const metadata: Metadata = { title: "Membres" };

export default function Members() {
  return <MembersPage />;
}
