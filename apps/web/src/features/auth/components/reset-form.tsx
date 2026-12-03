"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/password-field";
import { api, errorMessage, unwrap } from "@/lib/api";
import { resetSchema, validate, type FieldErrors } from "../forms";
import { AuthHeading } from "./auth-frame";
import { useShake } from "./use-shake";

export function ResetForm() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [values, setValues] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { ref, shake } = useShake<HTMLFormElement>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const { data, errors } = validate(resetSchema, values);
    setErrors(errors);
    if (!data) return shake();
    setPending(true);
    setFormError(null);
    try {
      await unwrap(api.POST("/api/v1/auth/password/reset", { body: { token, password: data.password } }));
      router.replace("/login?reset=1");
    } catch (error) {
      setFormError(errorMessage(error));
      shake();
      setPending(false);
    }
  }

  return (
    <Reveal>
      <AuthHeading title="Nouveau mot de passe" subtitle="Tous vos appareils seront déconnectés : reconnectez-vous ensuite." />
      <form ref={ref} onSubmit={submit} noValidate className="space-y-4">
        {formError && (
          <Alert>
            {formError}{" "}
            <Link href="/forgot-password" className="font-medium underline">
              Demander un nouveau lien
            </Link>
          </Alert>
        )}
        <div data-reveal className="gsap-hidden">
          <PasswordField
            label="Nouveau mot de passe"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
            error={errors.password}
            hint="Au moins 10 caractères, avec des lettres et des chiffres ou symboles."
          />
        </div>
        <div data-reveal className="gsap-hidden">
          <PasswordField
            label="Confirmer le mot de passe"
            autoComplete="new-password"
            value={values.confirm}
            onChange={(e) => setValues({ ...values, confirm: e.target.value })}
            error={errors.confirm}
          />
        </div>
        <div data-reveal className="gsap-hidden pt-2">
          <Button type="submit" loading={pending} className="w-full">
            Enregistrer le mot de passe
          </Button>
        </div>
      </form>
    </Reveal>
  );
}
