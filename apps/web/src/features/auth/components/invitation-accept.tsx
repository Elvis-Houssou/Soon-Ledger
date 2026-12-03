"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleSlash, Clock, MailX } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { OrDivider } from "@/components/ui/divider";
import { Field } from "@/components/ui/field";
import { GoogleButton } from "@/components/ui/google-button";
import { PasswordField } from "@/components/ui/password-field";
import { api, errorMessage, unwrap } from "@/lib/api";
import { acceptSchema, googleError, validate, type FieldErrors } from "../forms";
import { googleStartUrl, useEnterApp, useLogout, useMe } from "../queries";
import { AuthHeading } from "./auth-frame";
import { useShake } from "./use-shake";

export function InvitationAccept() {
  const { token } = useParams<{ token: string }>();
  const params = useSearchParams();
  const me = useMe();
  const preview = useQuery({
    queryKey: ["invitation", token],
    queryFn: () => unwrap(api.GET("/api/v1/auth/invitations/{token}", { params: { path: { token } } })),
  });

  if (preview.isPending || me.isPending) return <InvitationSkeleton />;
  if (preview.isError) {
    return (
      <Dead icon={<MailX className="size-6" aria-hidden />} title="Invitation introuvable">
        Le lien est incomplet ou n&apos;existe pas. Demandez à l&apos;Admin de votre organisation de vous renvoyer une invitation.
      </Dead>
    );
  }

  const invite = preview.data;
  if (invite.status === "accepted") {
    return (
      <Dead icon={<CircleSlash className="size-6" aria-hidden />} title="Invitation déjà acceptée">
        Vous avez déjà rejoint {invite.organization_name}.{" "}
        <Link href="/login" className="font-medium text-brand hover:underline">
          Connectez-vous
        </Link>
        .
      </Dead>
    );
  }
  if (invite.status !== "pending") {
    return (
      <Dead icon={<Clock className="size-6" aria-hidden />} title={invite.status === "expired" ? "Invitation expirée" : "Invitation annulée"}>
        Ce lien n&apos;est plus valable. Demandez à l&apos;Admin de {invite.organization_name} de vous envoyer une nouvelle invitation.
      </Dead>
    );
  }

  return (
    <Reveal>
      <AuthHeading
        title={`Rejoindre ${invite.organization_name}`}
        subtitle={
          <>
            Invitation pour <strong className="text-ink">{invite.email}</strong>.
          </>
        }
      />
      <AcceptPanel token={token} email={invite.email} accountExists={invite.account_exists} meEmail={me.data?.email ?? null} initialError={googleError(params.get("error"))} />
    </Reveal>
  );
}

function AcceptPanel({
  token,
  email,
  accountExists,
  meEmail,
  initialError,
}: {
  token: string;
  email: string;
  accountExists: boolean;
  meEmail: string | null;
  initialError: string | null;
}) {
  const enterApp = useEnterApp();
  const logout = useLogout(`/invitations/${token}`);
  const [values, setValues] = useState({ full_name: "", password: "", remember_me: true });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(initialError);
  const [pending, setPending] = useState(false);
  const { ref, shake } = useShake<HTMLFormElement>();
  const google = googleStartUrl({ intent: "invite", invitation: token, remember_me: values.remember_me });

  async function run(steps: () => Promise<void>) {
    setPending(true);
    setFormError(null);
    try {
      await steps();
      await enterApp();
    } catch (error) {
      setFormError(errorMessage(error));
      shake();
      setPending(false);
    }
  }

  const accept = (body: { full_name?: string; password?: string; remember_me: boolean }) =>
    unwrap(api.POST("/api/v1/auth/invitations/{token}/accept", { params: { path: { token } }, body }));

  // Déjà connecté : un clic suffit, si c'est la bonne adresse.
  if (meEmail) {
    if (meEmail.toLowerCase() !== email.toLowerCase()) {
      return (
        <div data-reveal className="gsap-hidden space-y-4">
          <Alert>
            Vous êtes connecté avec <strong>{meEmail}</strong>, mais l&apos;invitation est adressée à {email}.
          </Alert>
          <Button variant="secondary" className="w-full" loading={logout.isPending} onClick={() => logout.mutate(false)}>
            Changer de compte
          </Button>
        </div>
      );
    }
    return (
      <form ref={ref} onSubmit={(e) => (e.preventDefault(), run(() => accept({ remember_me: true })))} className="space-y-4">
        {formError && <Alert>{formError}</Alert>}
        <div data-reveal className="gsap-hidden">
          <Button type="submit" loading={pending} className="w-full">
            Rejoindre l&apos;organisation
          </Button>
        </div>
      </form>
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (accountExists) {
      if (!values.password) {
        setErrors({ password: "Saisissez votre mot de passe." });
        return shake();
      }
      setErrors({});
      return run(async () => {
        await unwrap(api.POST("/api/v1/auth/login", { body: { email, password: values.password, remember_me: values.remember_me } }));
        await accept({ remember_me: values.remember_me });
      });
    }
    const { data, errors } = validate(acceptSchema, values);
    setErrors(errors);
    if (!data) return shake();
    return run(() => accept(data));
  }

  return (
    <>
      <div data-reveal className="gsap-hidden">
        <GoogleButton href={google} />
      </div>
      <div data-reveal className="gsap-hidden my-6">
        <OrDivider />
      </div>
      <form ref={ref} onSubmit={submit} noValidate className="space-y-4">
        {formError && <Alert>{formError}</Alert>}
        {accountExists ? (
          <p data-reveal className="gsap-hidden text-[14px] text-ink-2">
            Vous avez déjà un compte SOON LEDGER : connectez-vous pour rejoindre cette organisation.
          </p>
        ) : (
          <div data-reveal className="gsap-hidden">
            <Field label="Nom complet" autoComplete="name" value={values.full_name} onChange={(e) => setValues({ ...values, full_name: e.target.value })} error={errors.full_name} />
          </div>
        )}
        <div data-reveal className="gsap-hidden">
          <PasswordField
            label={accountExists ? "Mot de passe" : "Choisissez un mot de passe"}
            autoComplete={accountExists ? "current-password" : "new-password"}
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
            error={errors.password}
            hint={accountExists ? undefined : "Au moins 10 caractères, avec des lettres et des chiffres ou symboles."}
          />
        </div>
        <div data-reveal className="gsap-hidden">
          <Checkbox label="Rester connecté" checked={values.remember_me} onChange={(e) => setValues({ ...values, remember_me: e.target.checked })} />
        </div>
        <div data-reveal className="gsap-hidden pt-2">
          <Button type="submit" loading={pending} className="w-full">
            {accountExists ? "Se connecter et rejoindre" : "Créer mon compte et rejoindre"}
          </Button>
        </div>
      </form>
    </>
  );
}

function Dead({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Reveal>
      <div data-reveal className="gsap-hidden mb-6 flex size-12 items-center justify-center rounded-full bg-surface-2 text-ink-2">
        {icon}
      </div>
      <AuthHeading title={title} subtitle={children} />
    </Reveal>
  );
}

function InvitationSkeleton() {
  return (
    <div aria-busy="true" aria-label="Chargement de l'invitation" className="animate-pulse space-y-4 motion-reduce:animate-none">
      <div className="h-8 w-3/4 rounded bg-surface-2" />
      <div className="h-4 w-1/2 rounded bg-surface-2" />
      <div className="mt-8 h-10 rounded-button bg-surface-2" />
      <div className="h-10 rounded-button bg-surface-2" />
    </div>
  );
}
