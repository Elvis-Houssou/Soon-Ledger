import { z } from "zod";

// Messages : clés du namespace « auth » (messages/*.json), traduites par validate().
// Mêmes règles que l'API (identity/domain.py, organizations/domain.py) : l'API reste l'autorité.
export const password = z
  .string()
  .min(10, "v.min10")
  .max(128, "v.max128")
  .refine((v) => !/^\d+$/.test(v) && !/^\p{L}+$/u.test(v), "v.mix");

const email = z.email("v.email");
const fullName = z.string().trim().min(2, "v.fullName").max(200);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "v.passwordRequired").max(128),
  remember_me: z.boolean(),
});

export const organizationSchema = z.object({
  organization_name: z.string().trim().min(2, "v.min2").max(200),
  organization_slug: z
    .string()
    .min(2, "v.min2")
    .max(60)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "v.slugFormat"),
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
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "v.mismatch" });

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

/** Traducteur next-intl du namespace « auth ». */
export type AuthT = { (key: string): string; has(key: string): boolean };

/** Erreurs de validation, champ par champ, pour l'affichage sous chaque input. */
export type FieldErrors = Partial<Record<string, string>>;

export function validate<T>(schema: z.ZodType<T>, values: unknown, t: AuthT): { data?: T; errors: FieldErrors } {
  const result = schema.safeParse(values);
  if (result.success) return { data: result.data, errors: {} };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= t.has(issue.message) ? t(issue.message) : issue.message;
  }
  return { errors };
}

/** Codes renvoyés par le retour Google (?error=CODE) : le message n'est pas dans l'URL. */
export function googleError(code: string | null, t: AuthT): string | null {
  if (!code) return null;
  return t.has(`google.${code}`) ? t(`google.${code}`) : t("google.default");
}
