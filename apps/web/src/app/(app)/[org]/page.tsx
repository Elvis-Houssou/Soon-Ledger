import type { Metadata } from "next";
import { Overview } from "@/features/organizations/components/overview";

// L'espace connecté se rend dans le navigateur : les cookies de session ne partent que vers /api
// (ADR 003, 004), le serveur Next ne connaît donc pas l'utilisateur et ne peut rien pré-rendre ici.
export const instant = false;

export const metadata: Metadata = { title: "Vue d'ensemble" };

export default function OrganizationHome() {
  return <Overview />;
}
