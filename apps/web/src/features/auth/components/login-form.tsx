"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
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
import { MfaStep } from "./mfa-step";
import { useShake } from "./use-shake";
import { Link } from "@/i18n/navigation";

export function LoginForm() {
  const t = useTranslations("auth");
  const params = useSearchParams();
  const enterApp = useEnterApp();
  const [values, setValues] = useState({ email: "", password: "", remember_me: true });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(googleError(params.get("error"), t));
  const [pending, setPending] = useState(false);
  // Double vérification : après le mot de passe, ou au retour de Google (?mfa=1).
  const [mfa, setMfa] = useState(params.get("mfa") === "1");
  const notice = params.get("reset") ? t("login.resetNotice") : null;
  const { ref, shake } = useShake<HTMLFormElement>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const { data, errors } = validate(loginSchema, values, t);
    setErrors(errors);
    if (!data) return shake();
    setPending(true);
    setFormError(null);
    try {
      const result = await unwrap(api.POST("/api/v1/auth/login", { body: data }));
      if (result && "mfa_required" in result) {
        setPending(false);
        return setMfa(true);
      }
      await enterApp();
    } catch (error) {
      setFormError(errorMessage(error));
      shake();
      setPending(false);
    }
  }

  if (mfa)
    return (
      <MfaStep
        onBack={(error) => {
          setMfa(false);
          setFormError(error ?? null);
          setValues((v) => ({ ...v, password: "" }));
        }}
      />
    );

  return (
    <Reveal>
      <AuthHeading title={t("login.title")} subtitle={t("login.subtitle")} />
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
            label={t("email")}
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
            error={errors.email}
          />
        </div>
        <div data-reveal className="gsap-hidden">
          <PasswordField
            label={t("password")}
            autoComplete="current-password"
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
            error={errors.password}
          />
        </div>
        <div data-reveal className="gsap-hidden flex items-center justify-between">
          <Checkbox
            label={t("remember")}
            checked={values.remember_me}
            onChange={(e) => setValues({ ...values, remember_me: e.target.checked })}
          />
          <Link href="/forgot-password" className="text-[14px] font-medium text-brand hover:underline">
            {t("login.forgot")}
          </Link>
        </div>
        <div data-reveal className="gsap-hidden pt-2">
          <Button type="submit" loading={pending} className="w-full">
            {t("signIn")}
          </Button>
        </div>
      </form>
      <p data-reveal className="gsap-hidden mt-8 text-center text-[14px] text-ink-2">
        {t("login.noSpace")}{" "}
        <Link href="/signup" className="font-medium text-brand hover:underline">
          {t("login.registerOrg")}
        </Link>
      </p>
      <p data-reveal className="gsap-hidden mt-2 text-center text-[13px] text-ink-2">
        {t("login.memberHint")}
      </p>
    </Reveal>
  );
}
