"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap, type Schemas } from "@/lib/api";

export type Proofs = Schemas["ProofsOut"];
export type ProofGroup = Schemas["GroupOut"];
export type Requirement = Schemas["RequirementOut"];
export type ProofKind = Requirement["kind"];
export type ProofsIn = Schemas["ProofsIn"];
export type ProofContent = Schemas["ProofContentIn"];
export type AlternativeIn = Schemas["AlternativeIn"];

export const KIND_LABELS: Record<ProofKind, string> = { link: "Lien", file: "Fichier", text: "Texte", checklist: "Checklist" };
export const KINDS: ProofKind[] = ["link", "file", "text", "checklist"];

const proofsKey = (org: string, task: string) => ["org", org, "tasks", task, "proofs"] as const;
const taskPath = (org: string, task: string) => ({ params: { path: { org_id: org, task_id: task } } });
const reqPath = (org: string, task: string, req: string) => ({ params: { path: { org_id: org, task_id: task, requirement_id: req } } });

export function useProofs(org: string, task: string) {
  return useQuery({ queryKey: proofsKey(org, task), queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/tasks/{task_id}/proofs", taskPath(org, task))) });
}

/** Chaque écriture renvoie l'état complet des preuves : il remplace le cache, l'historique se recharge. */
function useStore(org: string, task: string) {
  const queryClient = useQueryClient();
  return (proofs: Proofs) => {
    queryClient.setQueryData(proofsKey(org, task), proofs);
    queryClient.invalidateQueries({ queryKey: ["org", org, "tasks", task, "events"] });
  };
}

export function useSetProofs(org: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ task, body }: { task: string; body: ProofsIn }) =>
      unwrap(api.PUT("/api/v1/orgs/{org_id}/tasks/{task_id}/proofs", { ...taskPath(org, task), body })),
    onSuccess: (proofs, { task }) => queryClient.setQueryData(proofsKey(org, task), proofs),
  });
}

export function useAddProof(org: string, task: string) {
  const store = useStore(org, task);
  return useMutation({
    mutationFn: ({ requirement, body }: { requirement: string; body: ProofContent }) =>
      unwrap(api.POST("/api/v1/orgs/{org_id}/tasks/{task_id}/proofs/{requirement_id}/submissions", { ...reqPath(org, task, requirement), body })),
    onSuccess: store,
  });
}

export function useProposeAlternative(org: string, task: string) {
  const store = useStore(org, task);
  return useMutation({
    mutationFn: ({ requirement, body }: { requirement: string; body: AlternativeIn }) =>
      unwrap(api.POST("/api/v1/orgs/{org_id}/tasks/{task_id}/proofs/{requirement_id}/alternatives", { ...reqPath(org, task, requirement), body })),
    onSuccess: store,
  });
}

export function useDecideAlternative(org: string, task: string) {
  const store = useStore(org, task);
  return useMutation({
    mutationFn: ({ requirement, accept, reason }: { requirement: string; accept: boolean; reason?: string }) =>
      unwrap(api.POST("/api/v1/orgs/{org_id}/tasks/{task_id}/proofs/{requirement_id}/decision", { ...reqPath(org, task, requirement), body: { accept, reason } })),
    onSuccess: store,
  });
}

/**
 * Envoi d'un fichier : l'API signe une URL, le navigateur envoie directement au stockage
 * (progression réelle via XHR), puis l'API vérifie la réception.
 */
export async function uploadFile(org: string, file: File, onProgress: (ratio: number) => void) {
  const orgPath = { params: { path: { org_id: org } } };
  const started = await unwrap(
    api.POST("/api/v1/orgs/{org_id}/files", { ...orgPath, body: { filename: file.name, content_type: file.type || "application/octet-stream", size: file.size } }),
  );
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", started.upload_url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error("L'envoi du fichier a échoué.")));
    xhr.onerror = () => reject(new Error("L'envoi du fichier a échoué. Vérifiez votre connexion."));
    xhr.send(file);
  });
  return unwrap(api.POST("/api/v1/orgs/{org_id}/files/{file_id}/confirm", { params: { path: { org_id: org, file_id: started.id } } }));
}

export async function openFile(org: string, fileId: string) {
  // Onglet ouvert tout de suite (sinon bloqué comme pop-up), puis dirigé vers l'URL signée courte.
  const tab = window.open("", "_blank");
  const { url } = await unwrap(api.GET("/api/v1/orgs/{org_id}/files/{file_id}/url", { params: { path: { org_id: org, file_id: fileId } } }));
  if (tab) {
    tab.opener = null;
    tab.location.href = url;
  }
  else window.location.href = url;
}

/** « 2 sur 3 exigences remplies » : un groupe « Au moins une » compte pour une exigence. */
export function proofProgress(proofs: Proofs) {
  let done = 0;
  let total = 0;
  for (const g of proofs.groups) {
    const base = g.requirements.filter((r) => r.status === "required");
    if (g.optional || !base.length) continue;
    if (g.logic === "any") {
      total += 1;
      done += g.done ? 1 : 0;
    } else {
      total += base.length;
      done += base.filter((r) => r.fulfilled).length;
    }
  }
  return { done, total };
}

export function formatBytes(n: number) {
  return n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} Ko` : `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}
