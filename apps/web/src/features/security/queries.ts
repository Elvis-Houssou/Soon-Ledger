"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { meKey } from "@/features/auth/queries";

const statusKey = ["two-factor"] as const;

export function useTwoFactor() {
  return useQuery({ queryKey: statusKey, queryFn: () => unwrap(api.GET("/api/v1/auth/2fa")) });
}

export function useStartTwoFactor() {
  return useMutation({ mutationFn: () => unwrap(api.POST("/api/v1/auth/2fa/setup")) });
}

/** Activer, désactiver ou régénérer : la 2FA change, /me et le statut aussi. */
function useCodeAction<T>(call: (code: string) => Promise<T>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: call,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: statusKey });
      queryClient.invalidateQueries({ queryKey: meKey });
    },
  });
}

export const useEnableTwoFactor = () => useCodeAction((code) => unwrap(api.POST("/api/v1/auth/2fa/enable", { body: { code } })));
export const useDisableTwoFactor = () => useCodeAction((code) => unwrap(api.POST("/api/v1/auth/2fa/disable", { body: { code } })));
export const useRegenerateCodes = () => useCodeAction((code) => unwrap(api.POST("/api/v1/auth/2fa/recovery-codes", { body: { code } })));

/** Deuxième étape de la connexion (le ticket 2FA voyage dans un cookie httpOnly). */
export function verifyLoginCode(code: string) {
  return unwrap(api.POST("/api/v1/auth/2fa/verify", { body: { code } }));
}

/** Fichier texte des codes de secours, téléchargé côté navigateur (rien n'est renvoyé au serveur). */
export function downloadCodes(codes: string[], heading: string) {
  const blob = new Blob([`${heading}\n\n${codes.join("\n")}\n`], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "soon-ledger-codes-de-secours.txt";
  a.click();
  URL.revokeObjectURL(a.href);
}
