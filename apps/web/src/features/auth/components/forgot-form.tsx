"use client";

import { MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { api, errorMessage, unwrap } from "@/lib/api";
import { forgotSchema, validate, type FieldErrors } from "../forms";
import { AuthHeading } from "./auth-frame";
import { useShake } from "./use-shake";
import { Link } from "@/i18n/navigation";

export function ForgotForm() {
  const t = useTranslations("auth");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { ref, shake } = useShake<HTMLFormElement>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const { data, errors } = validate(forgotSchema, { email }, t);
    setErrors(errors);
    if (!data) return shake();
    setPending(true);
    setFormError(null);
    try {
      await unwrap(api.POST("/api/v1/auth/password/forgot", { body: data }));
      setSentTo(data.email);
    } catch (error) {
      setFormError(errorMessage(error));
      shake();
    } finally {
      setPending(false);
    }
  }

  if (sentTo) {
    return (
      <Reveal replayKey="sent">
        <div data-reveal className="gsap-hidden mb-6 flex size-12 items-center justify-center rounded-full bg-(--c-eff6ff) text-brand">
          <MailCheck className="size-6" aria-hidden />
        </div>
        <AuthHeading
          title={t("forgot.sentTitle")}
          subtitle={t.rich("forgot.sentBody", { email: sentTo, b: (chunks) => <strong className="text-ink">{chunks}</strong> })}
        />
        <p data-reveal className="gsap-hidden text-[14px] text-ink-2">
          {t.rich("forgot.nothing", {
            resend: (chunks) => (
              <button type="button" onClick={() => setSentTo(null)} className="font-medium text-brand hover:underline">
                {chunks}
              </button>
            ),
          })}
        </p>
      </Reveal>
    );
  }

  return (
    <Reveal>
      <AuthHeading title={t("forgot.title")} subtitle={t("forgot.subtitle")} />
      <form ref={ref} onSubmit={submit} noValidate className="space-y-4">
        {formError && <Alert>{formError}</Alert>}
        <div data-reveal className="gsap-hidden">
          <Field label={t("email")} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        </div>
        <div data-reveal className="gsap-hidden pt-2">
          <Button type="submit" loading={pending} className="w-full">
            {t("forgot.submit")}
          </Button>
        </div>
      </form>
      <p data-reveal className="gsap-hidden mt-8 text-center text-[14px]">
        <Link href="/login" className="font-medium text-brand hover:underline">
          {t("forgot.backToLogin")}
        </Link>
      </p>
    </Reveal>
  );
}
