"use client";

import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast";
import { meKey } from "@/features/auth/queries";
import { ApiError } from "@/lib/api";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () => {
      const client: QueryClient = new QueryClient({
        // Devenu Admin sans 2FA en cours de session : /me le signale et l'écran d'activation s'affiche.
        queryCache: new QueryCache({
          onError: (error) => {
            if (error instanceof ApiError && error.code === "MFA_SETUP_REQUIRED") client.invalidateQueries({ queryKey: meKey });
          },
        }),
        defaultOptions: {
          queries: {
            // Inutile de réessayer un refus (401/403/404) : seules les pannes réseau ou 5xx se rejouent.
            retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status < 500),
            refetchOnWindowFocus: true,
          },
        },
      });
      return client;
    },
  );
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}
