"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { intlLocale } from "@/i18n/client-locale";
import { Reveal } from "@/components/motion/reveal";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { useInvitations, useMembers, useOrganization } from "../queries";
import { Dashboard } from "./dashboard";
import { Link } from "@/i18n/navigation";

function isMorning(timezone: string): boolean {
  return Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: timezone }).format(new Date())) < 18;
}

function today(timezone: string): string {
  return new Intl.DateTimeFormat(intlLocale(), { weekday: "long", day: "numeric", month: "long", timeZone: timezone }).format(new Date());
}

export function Overview() {
  const t = useTranslations("overview");
  const tc = useTranslations("common");
  const { me, orgId, slug, isAdmin } = useWorkspace();
  const org = useOrganization(orgId);
  const members = useMembers(orgId);
  const invitations = useInvitations(orgId, isAdmin);

  if (org.isError || members.isError) {
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-8 text-center">
        <p className="font-medium text-ink">{t("loadFailed")}</p>
        <p className="mt-1 text-ink-2">{errorMessage(org.error ?? members.error)}</p>
        <Button className="mt-4" variant="secondary" onClick={() => (org.refetch(), members.refetch())}>
          {tc("retry")}
        </Button>
      </div>
    );
  }
  if (!org.data || !members.data) return <OverviewSkeleton />;

  const active = members.data.filter((m) => m.status === "active");
  const pending = (invitations.data ?? []).filter((i) => i.status === "pending");
  const deciders = active.filter((m) => m.roles.includes("decider"));
  const firstName = me.full_name.split(/\s+/)[0];

  const steps = [
    { done: true, title: t("steps.space.title"), detail: t("steps.space.detail") },
    { done: active.length > 1 || pending.length > 0, title: t("steps.invite.title"), detail: t("steps.invite.detail") },
    { done: deciders.length >= 1, title: t("steps.deciders.title"), detail: t("steps.deciders.detail") },
  ];

  return (
    <Dashboard
      header={
        <Reveal>
          <div data-reveal className="gsap-hidden">
            <p className="text-[14px] text-ink-2 first-letter:uppercase">{today(org.data.timezone)}</p>
            <h1 className="mt-1 text-[32px] leading-tight font-semibold tracking-[-0.02em] text-ink">
              {t("greeting", { hello: t(isMorning(org.data.timezone) ? "morning" : "evening"), name: firstName })}
            </h1>
            <p className="mt-1.5 text-[15px] text-ink-2">{t("status", { org: org.data.name })}</p>
          </div>
          {/* La mise en place reste visible pour l'Admin tant qu'elle n'est pas terminée. */}
          {isAdmin && steps.some((s) => !s.done) && (
            <div className="mt-6">
              <SetupChecklist slug={slug} steps={steps} />
            </div>
          )}
        </Reveal>
      }
    />
  );
}

function SetupChecklist({ slug, steps }: { slug: string; steps: { done: boolean; title: string; detail: string }[] }) {
  const t = useTranslations("overview");
  const done = steps.filter((s) => s.done).length;
  return (
    <section data-reveal className="gsap-hidden rounded-card border border-line bg-surface p-6 shadow-card" aria-labelledby="setup-title">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="setup-title" className="text-[18px] font-semibold text-ink">
          {t("setup")}
        </h2>
        <span className="text-[13.5px] text-ink-2">
          {t("progress", { done, total: steps.length })}
        </span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-success transition-[width] duration-700 ease-sl" style={{ width: `${(done / steps.length) * 100}%` }} />
      </div>
      <ol className="mt-5 space-y-1">
        {steps.map((step, i) => (
          <li key={step.title} className="flex items-start gap-3 rounded-input p-2">
            <span
              className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-[12.5px] font-semibold ${
                step.done ? "bg-success text-white" : "border border-line text-ink-2"
              }`}
            >
              {step.done ? <Check className="size-3.5" aria-label={t("done")} /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-[14.5px] font-medium ${step.done ? "text-ink-2 line-through decoration-ink-3" : "text-ink"}`}>{step.title}</p>
              <p className="text-[13.5px] text-ink-2">{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      {done < steps.length && (
        <Link
          href={`/${slug}/settings/members`}
          className="mt-4 inline-flex h-10 items-center rounded-button bg-brand px-4 text-[14.5px] font-medium text-white hover:bg-(--c-1d4fd8)"
        >
          {t("manageMembers")}
        </Link>
      )}
    </section>
  );
}

function OverviewSkeleton() {
  const t = useTranslations("overview");
  return (
    <div aria-busy="true" aria-label={t("loading")} className="animate-pulse motion-reduce:animate-none">
      <div className="h-4 w-40 rounded bg-surface-2" />
      <div className="mt-3 h-9 w-72 rounded bg-surface-2" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[124px] rounded-card bg-surface-2" />
        ))}
      </div>
      <div className="mt-6 h-64 rounded-card bg-surface-2" />
    </div>
  );
}
