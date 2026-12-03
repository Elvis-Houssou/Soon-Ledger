"use client";

import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { api, errorMessage, unwrap } from "@/lib/api";
import { forgotSchema, validate, type FieldErrors } from "../forms";
import { AuthHeading } from "./auth-frame";
import { useShake } from "./use-shake";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { ref, shake } = useShake<HTMLFormElement>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const { data, errors } = validate(forgotSchema, { email });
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
        <div data-reveal className="gsap-hidden mb-6 flex size-12 items-center justify-center rounded-full bg-[#EFF6FF] text-brand">
          <MailCheck className="size-6" aria-hidden />
        </div>
        <AuthHeading
          title="Vérifiez votre boîte mail"
          subtitle={
            <>
              Si un compte existe pour <strong className="text-ink">{sentTo}</strong>, un lien de réinitialisation vient
              d&apos;y être envoyé. Il est valable 15 minutes.
            </>
          }
        />
        <p data-reveal className="gsap-hidden text-[14px] text-ink-2">
          Rien reçu ? Regardez dans les indésirables, ou{" "}
          <button type="button" onClick={() => setSentTo(null)} className="font-medium text-brand hover:underline">
            renvoyez le lien
          </button>
          .
        </p>
      </Reveal>
    );
  }

  return (
    <Reveal>
      <AuthHeading title="Mot de passe oublié" subtitle="Indiquez votre e-mail : nous vous envoyons un lien pour en choisir un nouveau." />
      <form ref={ref} onSubmit={submit} noValidate className="space-y-4">
        {formError && <Alert>{formError}</Alert>}
        <div data-reveal className="gsap-hidden">
          <Field label="E-mail professionnel" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        </div>
        <div data-reveal className="gsap-hidden pt-2">
          <Button type="submit" loading={pending} className="w-full">
            Envoyer le lien
          </Button>
        </div>
      </form>
      <p data-reveal className="gsap-hidden mt-8 text-center text-[14px]">
        <Link href="/login" className="font-medium text-brand hover:underline">
          Retour à la connexion
        </Link>
      </p>
    </Reveal>
  );
}
