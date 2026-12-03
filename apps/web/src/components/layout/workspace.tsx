"use client";

import { createContext, use } from "react";
import type { Me } from "@/features/auth/queries";

export type Workspace = {
  me: Me;
  membership: Me["memberships"][number];
  orgId: string;
  slug: string;
  isAdmin: boolean;
};

export const WorkspaceContext = createContext<Workspace | null>(null);

/** Utilisateur connecté et organisation active, pour toutes les pages de l'espace. */
export function useWorkspace(): Workspace {
  const workspace = use(WorkspaceContext);
  if (!workspace) throw new Error("useWorkspace doit être utilisé dans AppShell");
  return workspace;
}
