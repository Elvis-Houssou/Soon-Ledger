"use client";

import { Check, Copy, Download, Info, KeyRound, LifeBuoy, ShieldCheck, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { useShake } from "@/features/auth/components/use-shake";
import { downloadCodes, useDisableTwoFactor, useEnableTwoFactor, useRegenerateCodes, useStartTwoFactor, useTwoFactor } from "../queries";
import { CodeInput } from "./code-input";

/** Carte « Double vérification » (écran 28) : configuration en 3 étapes, ou gestion une fois activée. */
export function TwoFactorCard({ onCodes }: { onCodes: (codes: string[]) => void }) {
  const t = useTranslations("security");
  const status = useTwoFactor();
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .from(".tf-icon", { autoAlpha: 0, scale: 0.85, duration: 0.25 })
        .from(".tf-head", { autoAlpha: 0, y: 6, duration: 0.25 }, 0.02)
        .from(".tf-note", { autoAlpha: 0, y: 6, duration: 0.25 }, 0.08)
        .from(".tf-step", { autoAlpha: 0, y: 8, duration: 0.28, stagger: 0.065 }, 0.13);
    },
    { scope: root, dependencies: [status.data?.enabled] },
  );

  return (
    <section ref={root} aria-labelledby="tf-title" className="rounded-card border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <ShieldCheck className="tf-icon mt-0.5 size-7 shrink-0 text-brand" aria-hidden />
        <div className="tf-head min-w-0 flex-1">
          <h2 id="tf-title" className="flex flex-wrap items-center gap-2 text-[18px] font-semibold text-ink">
            {t("title")}
            {status.data && !status.data.enabled && !status.data.required && (
              <span className="inline-flex items-center rounded-full bg-(--c-fffbeb) px-2.5 py-0.5 text-[12.5px] font-medium text-warning-text">{t("recommended")}</span>
            )}
            {status.data?.enabled && (
              <span className="tf-on inline-flex items-center gap-1 rounded-full bg-(--c-ecfdf5) px-2.5 py-0.5 text-[12.5px] font-medium text-success-text">
                <Check className="size-3.5" aria-hidden />
                {t("enabled")}
              </span>
            )}
          </h2>
          <p className="mt-0.5 text-[14px] text-ink-2">{t("subtitle")}</p>
        </div>
      </div>
      {status.data && !status.data.enabled && (
        <p className="tf-note mt-4 flex items-start gap-2 rounded-input bg-(--c-eff6ff) px-3 py-2.5 text-[13.5px] text-ink">
          <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
          <span>
            {/* Facultative par défaut : on la recommande ; imposée aux Admins si l'organisation l'exige. */}
            <strong className="font-semibold text-brand">{t(status.data.required ? "requiredLead" : "recommendedLead")}</strong>{" "}
            {t(status.data.required ? "requiredText" : "recommendedText")}
          </span>
        </p>
      )}
      {status.isError ? (
        <p role="alert" className="mt-4 text-[14px] text-danger-text">
          {errorMessage(status.error)}
        </p>
      ) : !status.data ? (
        <span aria-busy="true" className="sl-shimmer mt-4 block h-40 rounded-input" />
      ) : status.data.enabled ? (
        <Manage required={status.data.required} left={status.data.recovery_codes_left} onCodes={onCodes} />
      ) : (
        <Setup onCodes={onCodes} />
      )}
    </section>
  );
}

function Setup({ onCodes }: { onCodes: (codes: string[]) => void }) {
  const t = useTranslations("security");
  const toast = useToast();
  const start = useStartTwoFactor();
  const enable = useEnableTwoFactor();
  const [code, setCode] = useState("");
  const [qr, setQr] = useState<string | null>(null);
  const { ref, shake } = useShake<HTMLDivElement>();
  const { mutate: begin } = start;

  // Un nouveau secret dès l'ouverture : la personne n'a plus qu'à scanner.
  useEffect(() => begin(), [begin]);
  const uri = start.data?.otpauth_uri;
  useEffect(() => {
    if (!uri) return;
    let alive = true;
    import("qrcode")
      .then((q) => q.toString(uri, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0F172A", light: "#FFFFFF" } }))
      .then((svg) => alive && setQr(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`));
    return () => {
      alive = false;
    };
  }, [uri]);
  const qrBox = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (qr && qrBox.current && !prefersReducedMotion()) gsap.from(qrBox.current, { autoAlpha: 0, scale: 0.94, duration: 0.3, ease: "power2.out", delay: 0.08 });
  }, { dependencies: [qr] });

  const activate = (value = code) => {
    if (value.length !== 6 || enable.isPending) return;
    enable.mutate(value, {
      onSuccess: (r) => {
        toast(t("activated"));
        onCodes(r.recovery_codes);
      },
      onError: () => {
        setCode("");
        shake();
      },
    });
  };
  const secret = start.data?.secret.replace(/(.{4})/g, "$1 ").trim();

  return (
    <ol className="mt-5 grid gap-6 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-line">
      <li className="tf-step lg:pr-5">
        <Step n={1} title={t("step1.title")} />
        <p className="mt-1.5 pl-9 text-[13.5px] text-ink-2">{t("step1.text")}</p>
      </li>
      <li className="tf-step lg:px-5">
        <Step n={2} title={t("step2.title")} />
        <div className="mt-3 pl-9">
          <div ref={qrBox} className="flex size-[132px] items-center justify-center rounded-input border border-line bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- QR généré en SVG dans le navigateur */}
            {qr ? <img src={qr} alt={t("step2.qrAlt")} className="size-full" /> : <span className="sl-shimmer block size-full rounded" />}
          </div>
          <p className="mt-3 text-[12.5px] text-ink-2">{t("step2.key")}</p>
          <div className="mt-1 flex items-center gap-2">
            <code className="rounded-md bg-surface-2 px-2 py-1 font-mono text-[13px] text-ink">{secret ?? "…"}</code>
            <CopyButton text={start.data?.secret ?? ""} />
          </div>
          {start.isError && <p className="mt-2 text-[13px] text-danger-text">{errorMessage(start.error)}</p>}
        </div>
      </li>
      <li className="tf-step lg:pl-5">
        <Step n={3} title={t("step3.title")} />
        <div ref={ref} className="mt-3 space-y-3 pl-9 lg:pl-0">
          <CodeInput value={code} onChange={setCode} onComplete={activate} invalid={enable.isError} disabled={!start.data} />
          {enable.isError && (
            <p role="alert" className="text-[13px] text-danger-text">
              {errorMessage(enable.error)}
            </p>
          )}
          <Button className="w-full" loading={enable.isPending} disabled={code.length !== 6} onClick={() => activate()}>
            {t("activate")}
          </Button>
        </div>
      </li>
    </ol>
  );
}

function Step({ n, title }: { n: number; title: string }) {
  return (
    <h3 className="flex items-center gap-2.5 text-[14.5px] font-semibold text-ink">
      <span className="flex size-6.5 shrink-0 items-center justify-center rounded-full bg-brand text-[13px] font-semibold text-white">{n}</span>
      {title}
    </h3>
  );
}

type Action = "regenerate" | "disable";

/** 2FA activée : codes de secours restants, régénération et retrait (jamais pour un Admin). */
function Manage({ required, left, onCodes }: { required: boolean; left: number; onCodes: (codes: string[]) => void }) {
  const t = useTranslations("security");
  const toast = useToast();
  const regenerate = useRegenerateCodes();
  const disable = useDisableTwoFactor();
  const [action, setAction] = useState<Action | null>(null);
  const [code, setCode] = useState("");
  const { ref, shake } = useShake<HTMLDivElement>();
  const busy = regenerate.isPending || disable.isPending;
  const error = action === "disable" ? disable.error : regenerate.error;

  const confirm = (value = code) => {
    if (!action || busy || value.length < 6) return;
    const onError = () => {
      setCode("");
      shake();
    };
    if (action === "regenerate")
      regenerate.mutate(value, {
        onSuccess: (r) => {
          setAction(null);
          onCodes(r.recovery_codes);
        },
        onError,
      });
    else
      disable.mutate(value, {
        onSuccess: () => {
          toast(t("disabled"));
          setAction(null);
        },
        onError,
      });
  };

  return (
    <div className="tf-step mt-5 space-y-4">
      <p className={`flex items-center gap-2 text-[14px] ${left <= 2 ? "text-warning-text" : "text-ink-2"}`}>
        <KeyRound className="size-4" aria-hidden />
        {t("codesLeft", { n: left })}
      </p>
      {action ? (
        <div ref={ref} className="max-w-sm space-y-3 rounded-input border border-line p-4">
          <p className="text-[13.5px] text-ink">{t(`confirm.${action}`)}</p>
          <CodeInput value={code} onChange={setCode} onComplete={confirm} invalid={!!error} autoFocus />
          {error && (
            <p role="alert" className="text-[13px] text-danger-text">
              {errorMessage(error)}
            </p>
          )}
          <div className="flex gap-2">
            <Button variant={action === "disable" ? "danger" : "primary"} loading={busy} disabled={code.length !== 6} onClick={() => confirm()}>
              {t(`do.${action}`)}
            </Button>
            <Button variant="ghost" onClick={() => setAction(null)}>
              {t("cancel")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setAction("regenerate")}>
            <LifeBuoy className="size-4" aria-hidden />
            {t("do.regenerate")}
          </Button>
          {!required && (
            <Button variant="ghost" onClick={() => setAction("disable")}>
              {t("do.disable")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/** Codes de secours affichés une seule fois, révélés en cascade (spec 28). */
export function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone?: () => void }) {
  const t = useTranslations("security.recovery");
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .from(root.current, { autoAlpha: 0, y: 12, duration: 0.3, ease: "power3.out" })
        .from(".rc-code", { autoAlpha: 0, y: 6, duration: 0.2, stagger: 0.04 }, 0.1);
    },
    { scope: root },
  );
  return (
    <section ref={root} aria-labelledby="rc-title" className="rounded-card border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <LifeBuoy className="mt-0.5 size-6 shrink-0 text-brand" aria-hidden />
        <div>
          <h2 id="rc-title" className="text-[17px] font-semibold text-ink">
            {t("title")}
          </h2>
          <p className="mt-0.5 text-[14px] text-ink-2">{t("subtitle")}</p>
        </div>
      </div>
      <p className="mt-4 flex items-start gap-2 rounded-input bg-(--c-fffbeb) px-3 py-2.5 text-[13.5px] text-ink">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning-text" aria-hidden />
        <span>
          <strong className="font-semibold text-warning-text">{t("warnLead")}</strong> {t("warnText")}
        </span>
      </p>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        <ul className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {codes.map((c) => (
            <li key={c} className="rc-code rounded-input bg-surface-2 px-2 py-2 text-center font-mono text-[13.5px] text-ink">
              {c}
            </li>
          ))}
        </ul>
        <div className="flex gap-2 sm:flex-col">
          <CopyButton text={codes.join("\n")} label={t("copy")} />
          <Button variant="secondary" onClick={() => downloadCodes(codes, t("fileHeading"))}>
            <Download className="size-4" aria-hidden />
            {t("download")}
          </Button>
        </div>
      </div>
      {onDone && (
        <div className="mt-5 flex justify-end">
          <Button onClick={onDone}>{t("done")}</Button>
        </div>
      )}
    </section>
  );
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const t = useTranslations("security");
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  const Icon = copied ? Check : Copy;
  return label ? (
    <Button variant="secondary" onClick={copy} disabled={!text}>
      <Icon className="size-4" aria-hidden />
      {copied ? t("copied") : label}
    </Button>
  ) : (
    <button type="button" onClick={copy} disabled={!text} aria-label={copied ? t("copied") : t("copyKey")} className="inline-flex h-8 items-center gap-1.5 rounded-input border border-line px-2.5 text-[13px] text-ink hover:bg-surface-2 disabled:opacity-50">
      <Icon className="size-3.5" aria-hidden />
      {copied ? t("copied") : t("copy")}
    </button>
  );
}
