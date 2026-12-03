import createClient from "openapi-fetch";
import type { components, paths } from "@soon-ledger/api-types";

export type Schemas = components["schemas"];

/** Erreur RFC 9457 renvoyée par l'API ; `detail` est déjà rédigé en français. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

const NO_REFRESH = ["/auth/refresh", "/auth/login", "/auth/signup", "/auth/logout"];
let refreshing: Promise<boolean> | null = null;

/** Un seul refresh à la fois, même si plusieurs requêtes reçoivent un 401 en même temps. */
function refreshOnce(): Promise<boolean> {
  refreshing ??= fetch("/api/v1/auth/refresh", { method: "POST", credentials: "same-origin" })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** JWT de 10 min (ADR 004) : sur 401, on renouvelle via le refresh token puis on rejoue une fois. */
async function fetchWithRefresh(request: Request): Promise<Response> {
  const response = await fetch(request.clone());
  if (response.status !== 401 || NO_REFRESH.some((p) => request.url.includes(p))) {
    return response;
  }
  return (await refreshOnce()) ? fetch(request) : response;
}

export const api = createClient<paths>({ baseUrl: "", fetch: fetchWithRefresh });

type Problem = { code?: string; detail?: unknown };

/** Transforme la réponse d'openapi-fetch en données, ou lève une ApiError lisible. */
export async function unwrap<T>(
  call: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  const { data, error, response } = await call;
  if (response.ok) return data as T;
  const problem = (error ?? {}) as Problem;
  // 422 de FastAPI : liste d'erreurs de validation ; le front valide avant, c'est un filet.
  const detail = Array.isArray(problem.detail)
    ? "Certaines informations sont invalides. Vérifiez le formulaire."
    : typeof problem.detail === "string"
      ? problem.detail
      : "Le serveur n'a pas pu traiter la demande. Réessayez.";
  throw new ApiError(response.status, problem.code ?? `HTTP_${response.status}`, detail);
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Connexion au serveur impossible. Vérifiez votre réseau puis réessayez.";
}
