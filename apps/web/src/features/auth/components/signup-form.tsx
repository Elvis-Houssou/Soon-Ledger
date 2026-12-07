"use client";

import { ArrowLeft } from "lucide-react";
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
import { ApiError, api, errorMessage, unwrap } from "@/lib/api";
import { accountSchema, googleError, organizationSchema, slugify, validate, type FieldErrors } from "../forms";
import { googleStartUrl, useEnterApp } from "../queries";
import { AuthHeading } from "./auth-frame";
import { useShake } from "./use-shake";
import { Link } from "@/i18n/navigation";

const STEPS = ["stepOrg", "stepAccount"] as const;

function browserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function SignupForm() {
  const t = useTranslations("auth");
  const params = useSearchParams();
  const enterApp = useEnterApp();
  const [step, setStep] = useState<0 | 1>(0);
  const [slugTouched, setSlugTouched] = useState(false);
  const [org, setOrg] = useState({ organization_name: "", organization_slug: "" });
  const [account, setAccount] = useState({ full_name: "", email: "", password: "", remember_me: true });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(googleError(params.get("error"), t));
  const [pending, setPending] = useState(false);
  const { ref, shake } = useShake<HTMLFormElement>();
  const [timezone] = useState(browserTimezone);

  function next(event: FormEvent) {
    event.preventDefault();
    const { data, errors } = validate(organizationSchema, org, t);
    setErrors(errors);
    if (!data) return shake();
    setFormError(null);
    setStep(1);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const { data, errors } = validate(accountSchema, account, t);
    setErrors(errors);
    if (!data) return shake();
    setPending(true);
    setFormError(null);
    try {
      await unwrap(api.POST("/api/v1/auth/signup", { body: { ...org, ...data, timezone } }));
      await enterApp();
    } catch (error) {
      setPending(false);
      shake();
      // L'identifiant est sur l'étape 1 : on y revient, l'erreur sous le bon champ.
      if (error instanceof ApiError && ["SLUG_TAKEN", "INVALID_SLUG"].includes(error.code)) {
        setStep(0);
        setErrors({ organization_slug: error.message });
        return;
      }
      setFormError(errorMessage(error));
    }
  }

  return (
    <Reveal replayKey={step}>
      <ol data-reveal className="gsap-hidden mb-8 flex gap-2" aria-label={t("signup.stepsLabel")}>
        {STEPS.map((name, i) => (
          <li key={name} className="flex-1" aria-current={i === step ? "step" : undefined}>
            <span className="block h-1 overflow-hidden rounded-full bg-line">
              <span
                className="block h-full origin-left rounded-full bg-brand transition-[translate,scale,rotate] duration-500 ease-sl"
                style={{ transform: `scaleX(${i <= step ? 1 : 0})` }}
              />
            </span>
            <span className={`mt-2 block text-[13px] ${i === step ? "font-medium text-ink" : "text-ink-2"}`}>
              {t("signup.stepOf", { n: i + 1, label: t(`signup.${name}`) })}
            </span>
          </li>
        ))}
      </ol>

      {step === 0 ? (
        <form ref={ref} onSubmit={next} noValidate className="space-y-4">
          <AuthHeading
            title={t("signup.orgTitle")}
            subtitle={t("signup.orgSubtitle")}
          />
          {formError && <Alert>{formError}</Alert>}
          <div data-reveal className="gsap-hidden">
            <Field
              label={t("signup.orgName")}
              autoComplete="organization"
              value={org.organization_name}
              onChange={(e) =>
                setOrg({
                  organization_name: e.target.value,
                  organization_slug: slugTouched ? org.organization_slug : slugify(e.target.value),
                })
              }
              error={errors.organization_name}
            />
          </div>
          <div data-reveal className="gsap-hidden">
            <Field
              label={t("signup.slug")}
              value={org.organization_slug}
              onChange={(e) => {
                setSlugTouched(true);
                setOrg({ ...org, organization_slug: e.target.value.toLowerCase() });
              }}
              error={errors.organization_slug}
              hint={t.rich("signup.slugHint", {
                slug: org.organization_slug || "…",
                b: (chunks) => <strong className="text-ink">{chunks}</strong>,
              })}
            />
          </div>
          <div data-reveal className="gsap-hidden pt-2">
            <Button type="submit" className="w-full">
              {t("signup.continue")}
            </Button>
          </div>
          <p data-reveal className="gsap-hidden pt-4 text-center text-[14px] text-ink-2">
            {t("signup.haveAccount")}{" "}
            <Link href="/login" className="font-medium text-brand hover:underline">
              {t("signIn")}
            </Link>
          </p>
        </form>
      ) : (
        <form ref={ref} onSubmit={submit} noValidate className="space-y-4">
          <AuthHeading
            title={t("signup.accountTitle")}
            subtitle={t.rich("signup.accountSubtitle", { org: org.organization_name, b: (chunks) => <strong className="text-ink">{chunks}</strong> })}
          />
          <div data-reveal className="gsap-hidden">
            <GoogleButton
              label={t("signup.google")}
              href={googleStartUrl({ intent: "signup", remember_me: account.remember_me, timezone, ...org })}
            />
          </div>
          <div data-reveal className="gsap-hidden py-2">
            <OrDivider />
          </div>
          {formError && <Alert>{formError}</Alert>}
          <div data-reveal className="gsap-hidden">
            <Field
              label={t("fullName")}
              autoComplete="name"
              value={account.full_name}
              onChange={(e) => setAccount({ ...account, full_name: e.target.value })}
              error={errors.full_name}
            />
          </div>
          <div data-reveal className="gsap-hidden">
            <Field
              label={t("email")}
              type="email"
              autoComplete="email"
              value={account.email}
              onChange={(e) => setAccount({ ...account, email: e.target.value })}
              error={errors.email}
            />
          </div>
          <div data-reveal className="gsap-hidden">
            <PasswordField
              label={t("password")}
              autoComplete="new-password"
              value={account.password}
              onChange={(e) => setAccount({ ...account, password: e.target.value })}
              error={errors.password}
              hint={t("passwordHint")}
            />
          </div>
          <div data-reveal className="gsap-hidden">
            <Checkbox
              label={t("remember")}
              checked={account.remember_me}
              onChange={(e) => setAccount({ ...account, remember_me: e.target.checked })}
            />
          </div>
          <div data-reveal className="gsap-hidden flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setStep(0)} aria-label={t("signup.back")}>
              <ArrowLeft className="size-4" aria-hidden />
            </Button>
            <Button type="submit" loading={pending} className="flex-1">
              {t("signup.submit")}
            </Button>
          </div>
        </form>
      )}
    </Reveal>
  );
}
