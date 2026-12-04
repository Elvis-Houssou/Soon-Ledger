"use client";

import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/password-field";
import { api, errorMessage, unwrap } from "@/lib/api";
import { resetSchema, validate, type FieldErrors } from "../forms";
import { AuthHeading } from "./auth-frame";
import { useShake } from "./use-shake";
import { Link, useRouter } from "@/i18n/navigation";

export function ResetForm() {
  const { token } = useParams<{ token: string }>();
  const t = useTranslations("auth");
  const router = useRouter();
  const [values, setValues] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { ref, shake } = useShake<HTMLFormElement>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const { data, errors } = validate(resetSchema, values, t);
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
      <AuthHeading title={t("reset.title")} subtitle={t("reset.subtitle")} />
      <form ref={ref} onSubmit={submit} noValidate className="space-y-4">
        {formError && (
          <Alert>
            {formError}{" "}
            <Link href="/forgot-password" className="font-medium underline">
              {t("reset.requestNew")}
            </Link>
          </Alert>
        )}
        <div data-reveal className="gsap-hidden">
          <PasswordField
            label={t("reset.newPassword")}
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
            error={errors.password}
            hint={t("passwordHint")}
          />
        </div>
        <div data-reveal className="gsap-hidden">
          <PasswordField
            label={t("reset.confirm")}
            autoComplete="new-password"
            value={values.confirm}
            onChange={(e) => setValues({ ...values, confirm: e.target.value })}
            error={errors.confirm}
          />
        </div>
        <div data-reveal className="gsap-hidden pt-2">
          <Button type="submit" loading={pending} className="w-full">
            {t("reset.submit")}
          </Button>
        </div>
      </form>
    </Reveal>
  );
}
