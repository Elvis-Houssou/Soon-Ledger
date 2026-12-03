import { z } from "zod";

// Mêmes règles que l'API (identity/domain.py, organizations/domain.py) : l'API reste l'autorité.
export const password = z
  .string()
  .min(10, "Au moins 10 caractères.")
  .max(128, "Au plus 128 caractères.")
  .refine((v) => !/^\d+$/.test(v) && !/^\p{L}+$/u.test(v), "Mélangez lettres et chiffres ou symboles.");

const email = z.email("Adresse e-mail invalide.");
const fullName = z.string().trim().min(2, "Votre nom complet, au moins 2 caractères.").max(200);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Saisissez votre mot de passe.").max(128),
  remember_me: z.boolean(),
});

export const organizationSchema = z.object({
  organization_name: z.string().trim().min(2, "Au moins 2 caractères.").max(200),
  organization_slug: z
    .string()
    .min(2, "Au moins 2 caractères.")
    .max(60)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lettres minuscules, chiffres et tirets."),
});

export const accountSchema = z.object({
  full_name: fullName,
  email,
  password,
  remember_me: z.boolean(),
});

export const acceptSchema = z.object({ full_name: fullName, password, remember_me: z.boolean() });
export const forgotSchema = z.object({ email });
export const resetSchema = z
  .object({ password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Les deux saisies diffèrent." });

/** Même transformation que `slugify` côté API. */
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/** Erreurs de validation, champ par champ, pour l'affichage sous chaque input. */
export type FieldErrors = Partial<Record<string, string>>;

export function validate<T>(schema: z.ZodType<T>, values: unknown): { data?: T; errors: FieldErrors } {
  const result = schema.safeParse(values);
  if (result.success) return { data: result.data, errors: {} };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return { errors };
}

/** Codes renvoyés par le retour Google (?error=CODE) : le message n'est pas dans l'URL. */
export const GOOGLE_ERRORS: Record<string, string> = {
  GOOGLE_NOT_CONFIGURED: "La connexion Google n'est pas encore activée.",
  GOOGLE_STATE_INVALID: "La session Google a expiré. Recommencez.",
  GOOGLE_EXCHANGE_FAILED: "Google a refusé la connexion. Recommencez.",
  GOOGLE_TOKEN_INVALID: "Google a renvoyé une réponse invalide. Recommencez.",
  GOOGLE_EMAIL_UNVERIFIED: "Votre adresse Google n'est pas vérifiée.",
  NO_ACCOUNT: "Aucun compte pour cette adresse : inscrivez votre organisation ou demandez une invitation.",
  SLUG_TAKEN: "Cet identifiant d'organisation est déjà pris.",
  INVALID_SLUG: "Identifiant : lettres minuscules, chiffres et tirets.",
  EMAIL_ALREADY_REGISTERED: "Un compte existe déjà avec cette adresse. Connectez-vous d'abord.",
  INVITATION_NOT_PENDING: "Cette invitation n'est plus valable.",
  ALREADY_MEMBER: "Vous êtes déjà membre de cette organisation.",
};

export function googleError(code: string | null): string | null {
  if (!code) return null;
  return GOOGLE_ERRORS[code] ?? "La connexion avec Google a échoué. Réessayez ou utilisez votre e-mail.";
}
