"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { OrDivider } from "@/components/ui/divider";
import { Field } from "@/components/ui/field";
import { GoogleButton } from "@/components/ui/google-button";
import { PasswordField } from "@/components/ui/password-field";
import { api, errorMessage, unwrap } from "@/lib/api";
import { googleError, loginSchema, validate, type FieldErrors } from "../forms";
import { googleStartUrl, useEnterApp } from "../queries";
import { AuthHeading } from "./auth-frame";
import { useShake } from "./use-shake";

export function LoginForm() {
  const params = useSearchParams();
  const enterApp = useEnterApp();
  const [values, setValues] = useState({ email: "", password: "", remember_me: true });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(googleError(params.get("error")));
  const [pending, setPending] = useState(false);
  const notice = params.get("reset") ? "Mot de passe enregistré. Connectez-vous avec le nouveau." : null;
  const { ref, shake } = useShake<HTMLFormElement>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const { data, errors } = validate(loginSchema, values);
    setErrors(errors);
    if (!data) return shake();
    setPending(true);
    setFormError(null);
    try {
      await unwrap(api.POST("/api/v1/auth/login", { body: data }));
      await enterApp();
    } catch (error) {
      setFormError(errorMessage(error));
      shake();
      setPending(false);
    }
  }

  return (
    <Reveal>
      <AuthHeading title="Connexion" subtitle="Retrouvez l'espace de votre organisation." />
      <div data-reveal className="gsap-hidden">
        <GoogleButton href={googleStartUrl({ intent: "login", remember_me: values.remember_me })} />
      </div>
      <div data-reveal className="gsap-hidden my-6">
        <OrDivider />
      </div>
      <form ref={ref} onSubmit={submit} noValidate className="space-y-4">
        {formError ? <Alert>{formError}</Alert> : notice && <Alert tone="success">{notice}</Alert>}
        <div data-reveal className="gsap-hidden">
          <Field
            label="E-mail professionnel"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
            error={errors.email}
          />
        </div>
        <div data-reveal className="gsap-hidden">
          <PasswordField
            label="Mot de passe"
            autoComplete="current-password"
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
            error={errors.password}
          />
        </div>
        <div data-reveal className="gsap-hidden flex items-center justify-between">
          <Checkbox
            label="Rester connecté"
            checked={values.remember_me}
            onChange={(e) => setValues({ ...values, remember_me: e.target.checked })}
          />
          <Link href="/forgot-password" className="text-[14px] font-medium text-brand hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>
        <div data-reveal className="gsap-hidden pt-2">
          <Button type="submit" loading={pending} className="w-full">
            Se connecter
          </Button>
        </div>
      </form>
      <p data-reveal className="gsap-hidden mt-8 text-center text-[14px] text-ink-2">
        Votre organisation n&apos;a pas encore d&apos;espace ?{" "}
        <Link href="/signup" className="font-medium text-brand hover:underline">
          Inscrire l&apos;organisation
        </Link>
      </p>
      <p data-reveal className="gsap-hidden mt-2 text-center text-[13px] text-ink-2">
        Membre d&apos;une équipe ? Utilisez le lien d&apos;invitation reçu par e-mail.
      </p>
    </Reveal>
  );
}
