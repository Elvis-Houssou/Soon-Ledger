"use client";

import { LaptopMinimal, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/features/auth/queries";
import { Ring, onTimeRate } from "@/features/organizations/components/dashboard";
import { Avatar } from "@/features/tasks/components/bits";
import { isoDay, useTasks } from "@/features/tasks/queries";
import { RecoveryCodes, TwoFactorCard } from "./two-factor";

/** Écran 28 : profil, engagements tenus, double vérification, codes de secours, sessions. */
export function AccountPage() {
  const t = useTranslations("account");
  const [codes, setCodes] = useState<string[] | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".ac-title", { autoAlpha: 0, y: 10, duration: 0.3 })
        .from(".ac-sub", { autoAlpha: 0, y: 6, duration: 0.25, ease: "power2.out" }, 0.04)
        .from(".ac-card", { autoAlpha: 0, y: 12, duration: 0.35, stagger: 0.06 }, 0.12);
    },
    { scope: root },
  );
  return (
    <div ref={root}>
      <h1 className="ac-title text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">{t("title")}</h1>
      <p className="ac-sub mt-1 text-[15px] text-ink-2">{t("subtitle")}</p>
      <div className="mt-7 grid items-start gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className="ac-card">
          <Profile />
        </div>
        <div className="space-y-5">
          <div className="ac-card">
            <TwoFactorCard onCodes={setCodes} />
          </div>
          {codes && <RecoveryCodes codes={codes} onDone={() => setCodes(null)} />}
          <div className="ac-card">
            <Sessions />
          </div>
        </div>
      </div>
    </div>
  );
}

function Profile() {
  const t = useTranslations("account");
  const tr = useTranslations("labels.role");
  const { me, membership, orgId } = useWorkspace();
  const tasks = useTasks(orgId);
  const mine = (tasks.data ?? []).filter((x) => x.assignee_id === me.user_id);
  const validated = mine.filter((x) => x.status === "validated" && x.validated_at);
  const onTime = validated.filter((x) => isoDay(new Date(x.validated_at!)) <= x.due_date).length;
  const rate = onTimeRate(mine);
  return (
    <section aria-labelledby="ac-profile" className="rounded-card border border-line bg-surface p-6">
      <h2 id="ac-profile" className="text-[17px] font-semibold text-ink">
        {t("profile")}
      </h2>
      <p className="mt-0.5 text-[13.5px] text-ink-2">{t("profileHint")}</p>
      <div className="mt-6 flex flex-col items-center text-center">
        <Avatar name={me.full_name} size={88} />
        <p className="mt-3 text-[20px] font-semibold text-ink">{me.full_name}</p>
        <p className="text-[14px] text-ink-2">{me.email}</p>
        <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
          {membership.roles.map((r) => (
            <li key={r} className="rounded-full bg-(--c-eff6ff) px-2.5 py-0.5 text-[12.5px] font-medium text-brand">
              {tr(r)}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 flex items-center gap-4 border-t border-line pt-5">
        {tasks.data ? <Ring value={rate} /> : <span className="sl-shimmer block size-16 rounded-full" />}
        <div>
          <p className="text-[15px] font-semibold text-ink">{t("engagement")}</p>
          <p className="mt-0.5 text-[13.5px] text-ink-2">
            {validated.length ? t("engagementDetail", { onTime, total: validated.length }) : t("engagementNone")}
          </p>
        </div>
      </div>
    </section>
  );
}

function Sessions() {
  const t = useTranslations("account.sessions");
  const logout = useLogout();
  const [confirming, setConfirming] = useState(false);
  return (
    <section aria-labelledby="ac-sessions" className="rounded-card border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <LaptopMinimal className="mt-0.5 size-6 shrink-0 text-ink-2" aria-hidden />
        <div>
          <h2 id="ac-sessions" className="text-[17px] font-semibold text-ink">
            {t("title")}
          </h2>
          <p className="mt-0.5 text-[14px] text-ink-2">{t("subtitle")}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-3 rounded-input border border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-[14px] font-medium text-ink">
          <span className="size-2 rounded-full bg-success" aria-hidden />
          {t("current")}
        </p>
        {confirming ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13.5px] text-ink-2">{t("confirm")}</span>
            <Button variant="danger" loading={logout.isPending} onClick={() => logout.mutate(true)}>
              {t("yes")}
            </Button>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              {t("no")}
            </Button>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => setConfirming(true)}>
            <LogOut className="size-4" aria-hidden />
            {t("logoutAll")}
          </Button>
        )}
      </div>
    </section>
  );
}
