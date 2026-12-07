"use client";

import { MailPlus, UserRoundCheck, UserRoundX, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Reveal } from "@/components/motion/reveal";
import { initials } from "@/components/layout/user-menu";
import { useWorkspace } from "@/components/layout/workspace";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { useShake } from "@/features/auth/components/use-shake";
import { errorMessage } from "@/lib/api";
import { z } from "zod";
import {
  ROLES,
  useInvitations,
  useInvite,
  useMembers,
  useRevokeInvitation,
  useUpdateMember,
  type Invitation,
  type Member,
  type Role,
} from "../queries";

type Feedback = { tone: "error" | "success"; text: string } | null;

export function MembersPage() {
  const t = useTranslations("members");
  const tc = useTranslations("common");
  const { orgId, isAdmin, me } = useWorkspace();
  const members = useMembers(orgId);
  const invitations = useInvitations(orgId, isAdmin);
  const [inviting, setInviting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [justInvited, setJustInvited] = useState<string | null>(null);
  const pending = (invitations.data ?? []).filter((i) => i.status === "pending");

  return (
    <Reveal>
      <div data-reveal className="gsap-hidden mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">{t("title")}</h1>
          <p className="mt-1 text-[15px] text-ink-2">
            {t(isAdmin ? "subtitleAdmin" : "subtitle")}
          </p>
        </div>
        {isAdmin && !inviting && (
          <Button onClick={() => setInviting(true)}>
            <MailPlus className="size-4" aria-hidden />
            {t("invite")}
          </Button>
        )}
      </div>

      {feedback && <FeedbackBanner feedback={feedback} onClose={() => setFeedback(null)} />}

      {isAdmin && inviting && (
        <InvitePanel
          orgId={orgId}
          onClose={() => setInviting(false)}
          onInvited={(inv) => {
            setJustInvited(inv.id);
            setFeedback({ tone: "success", text: t("invited", { email: inv.email }) });
          }}
        />
      )}

      {isAdmin && pending.length > 0 && (
        // Pas de data-reveal : cette section peut apparaître après l'entrée de la page (première invitation).
        <section className="mb-6 rounded-card border border-line bg-surface shadow-card" aria-labelledby="pending-title">
          <h2 id="pending-title" className="border-b border-line px-5 py-4 text-[16px] font-semibold text-ink">
            {t("pending")} <span className="ml-1 font-normal text-ink-2">{pending.length}</span>
          </h2>
          <ul className="divide-y divide-line">
            {pending.map((inv) => (
              <InvitationRow key={inv.id} orgId={orgId} invitation={inv} highlight={inv.id === justInvited} onError={(text) => setFeedback({ tone: "error", text })} />
            ))}
          </ul>
        </section>
      )}

      <section data-reveal className="gsap-hidden rounded-card border border-line bg-surface shadow-card" aria-labelledby="members-title">
        <h2 id="members-title" className="border-b border-line px-5 py-4 text-[16px] font-semibold text-ink">
          {t("team")} {members.data && <span className="ml-1 font-normal text-ink-2">{members.data.length}</span>}
        </h2>
        {members.isError ? (
          <div className="p-6 text-center">
            <p className="text-ink-2">{errorMessage(members.error)}</p>
            <Button variant="secondary" className="mt-3" onClick={() => members.refetch()}>
              {tc("retry")}
            </Button>
          </div>
        ) : !members.data ? (
          <ul aria-busy="true" aria-label={t("loading")} className="animate-pulse divide-y divide-line motion-reduce:animate-none">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex items-center gap-3 px-5 py-4">
                <span className="size-10 rounded-full bg-surface-2" />
                <span className="h-4 w-48 rounded bg-surface-2" />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="divide-y divide-line">
            {members.data.map((m) => (
              <MemberRow key={m.membership_id} orgId={orgId} member={m} editable={isAdmin} isMe={m.user_id === me.user_id} onError={(text) => setFeedback({ tone: "error", text })} />
            ))}
          </ul>
        )}
      </section>
    </Reveal>
  );
}

function FeedbackBanner({ feedback, onClose }: { feedback: NonNullable<Feedback>; onClose: () => void }) {
  const t = useTranslations("members");
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!prefersReducedMotion()) gsap.from(root.current, { y: -8, autoAlpha: 0, duration: 0.25 });
    },
    { dependencies: [feedback.text], revertOnUpdate: true },
  );
  return (
    <div ref={root} className="relative mb-6">
      <Alert tone={feedback.tone}>{feedback.text}</Alert>
      <button type="button" onClick={onClose} aria-label={t("closeMessage")} className="absolute top-2 right-2 rounded p-1 text-ink-2 hover:text-ink">
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}

function RoleChips({ value, onToggle, disabled }: { value: Role[]; onToggle: (role: Role) => void; disabled?: boolean }) {
  const t = useTranslations("members");
  const tl = useTranslations("labels");
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("roles")}>
      {ROLES.map((role) => {
        const on = value.includes(role);
        return (
          <button
            key={role}
            type="button"
            disabled={disabled}
            aria-pressed={on}
            title={t(`roleHelp.${role}`)}
            onClick={() => onToggle(role)}
            className={`h-8 rounded-full border px-3 text-[13px] font-medium transition-[background-color,border-color,color,translate,scale,rotate] duration-200 ease-sl active:scale-95 disabled:cursor-default ${
              on ? "border-brand bg-(--c-eff6ff) text-(--c-1d4ed8)" : "border-line text-ink-2 enabled:hover:border-ink-3 enabled:hover:text-ink"
            }`}
          >
            {tl(`role.${role}`)}
          </button>
        );
      })}
    </div>
  );
}

const inviteSchema = z.object({ email: z.email() });

function InvitePanel({ orgId, onClose, onInvited }: { orgId: string; onClose: () => void; onInvited: (inv: Invitation) => void }) {
  const t = useTranslations("members");
  const tc = useTranslations("common");
  const invite = useInvite(orgId);
  const [email, setEmail] = useState("");
  const [roles, setRoles] = useState<Role[]>(["member"]);
  const [error, setError] = useState<string>();
  const { ref, shake } = useShake<HTMLFormElement>();
  const panel = useRef<HTMLDivElement>(null);

  // Le panneau se déplie depuis le haut : on voit où le formulaire s'insère.
  useGSAP(() => {
    if (!prefersReducedMotion()) gsap.from(panel.current, { height: 0, autoAlpha: 0, duration: 0.32, ease: "power3.out", clearProps: "height" });
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = inviteSchema.safeParse({ email });
    if (!parsed.success) {
      setError(t("invalidEmail"));
      return shake();
    }
    if (roles.length === 0) {
      setError(t("pickRole"));
      return shake();
    }
    setError(undefined);
    try {
      const created = await invite.mutateAsync({ email: parsed.data.email, roles });
      onInvited(created);
      setEmail("");
      setRoles(["member"]);
    } catch (e) {
      setError(errorMessage(e));
      shake();
    }
  }

  return (
    <div ref={panel} className="mb-6 overflow-hidden">
      <form ref={ref} onSubmit={submit} noValidate className="rounded-card border border-brand/30 bg-surface p-5 shadow-card">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-semibold text-ink">{t("invite")}</h2>
            <p className="mt-0.5 text-[14px] text-ink-2">{t("inviteHint")}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={tc("close")} className="rounded p-1 text-ink-2 hover:text-ink">
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
          <Field label={t("email")} type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <div>
            <span className="mb-1.5 block text-[13.5px] font-medium text-ink">{t("roles")}</span>
            <RoleChips value={roles} onToggle={(r) => setRoles((rs) => (rs.includes(r) ? rs.filter((x) => x !== r) : [...rs, r]))} />
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            {tc("cancel")}
          </Button>
          <Button type="submit" loading={invite.isPending}>
            {t("send")}
          </Button>
        </div>
      </form>
    </div>
  );
}

function daysLeft(iso: string, t: (key: string, values?: Record<string, number>) => string): string {
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
  return days <= 1 ? t("expiresSoon") : t("expiresIn", { days });
}

function InvitationRow({ orgId, invitation, highlight, onError }: { orgId: string; invitation: Invitation; highlight: boolean; onError: (text: string) => void }) {
  const t = useTranslations("members");
  const tl = useTranslations("labels");
  const revoke = useRevokeInvitation(orgId);
  const row = useRef<HTMLLIElement>(null);

  // La nouvelle invitation s'insère et s'éclaire brièvement : on la repère d'un coup d'œil.
  useGSAP(() => {
    if (!highlight || prefersReducedMotion()) return;
    gsap
      .timeline()
      .from(row.current, { height: 0, autoAlpha: 0, duration: 0.3, clearProps: "height" })
      .fromTo(row.current, { backgroundColor: "#EFF6FF" }, { backgroundColor: "rgba(239,246,255,0)", duration: 1.4, clearProps: "backgroundColor" });
  });

  return (
    <li ref={row} className="flex flex-wrap items-center gap-3 overflow-hidden px-5 py-3.5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-dashed border-ink-3 text-ink-2">
        <MailPlus className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14.5px] font-medium text-ink">{invitation.email}</p>
        <p className="text-[13px] text-ink-2">
          {invitation.roles.map((r) => tl(`role.${r}`)).join(", ")}, {daysLeft(invitation.expires_at, t)}
        </p>
      </div>
      <Button
        variant="ghost"
        loading={revoke.isPending}
        onClick={() => revoke.mutate(invitation.id, { onError: (e) => onError(errorMessage(e)) })}
      >
        {t("revoke")}
      </Button>
    </li>
  );
}

function MemberRow({ orgId, member, editable, isMe, onError }: { orgId: string; member: Member; editable: boolean; isMe: boolean; onError: (text: string) => void }) {
  const t = useTranslations("members");
  const tl = useTranslations("labels");
  const update = useUpdateMember(orgId);
  const deactivated = member.status === "deactivated";
  const mutate = (patch: { roles?: Role[]; status?: Member["status"] }) =>
    update.mutate({ membershipId: member.membership_id, ...patch }, { onError: (e) => onError(errorMessage(e)) });

  function toggle(role: Role) {
    const roles = member.roles.includes(role) ? member.roles.filter((r) => r !== role) : [...member.roles, role];
    if (roles.length === 0) return onError(t("keepOneRole"));
    mutate({ roles });
  }

  return (
    <li className={`flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center ${deactivated ? "bg-surface-2/50" : ""}`}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold ${deactivated ? "bg-surface-2 text-ink-3" : "bg-(--c-dbeafe) text-(--c-1d4ed8)"}`}>
          {initials(member.full_name)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[14.5px] font-medium text-ink">
            {member.full_name}
            {isMe && <span className="ml-2 text-[13px] font-normal text-ink-2">{t("you")}</span>}
            {deactivated && <span className="ml-2 rounded-full bg-surface-2 px-2 py-0.5 text-[12px] font-medium text-ink-2">{t("deactivated")}</span>}
          </p>
          <p className="truncate text-[13px] text-ink-2">{member.email}</p>
        </div>
      </div>
      {editable ? (
        <div className="flex flex-wrap items-center gap-3">
          <RoleChips value={member.roles} onToggle={toggle} disabled={deactivated} />
          {/* On ne se désactive pas soi-même : on se couperait l'accès. */}
          {!isMe && <Button
            variant={deactivated ? "secondary" : "danger"}
            className="h-8 px-3 text-[13px]"
            onClick={() => mutate({ status: deactivated ? "active" : "deactivated" })}
            aria-label={t("toggleLabel", { action: t(deactivated ? "reactivate" : "deactivate"), name: member.full_name })}
          >
            {deactivated ? <UserRoundCheck className="size-4" aria-hidden /> : <UserRoundX className="size-4" aria-hidden />}
            {t(deactivated ? "reactivate" : "deactivate")}
          </Button>}
        </div>
      ) : (
        <p className="text-[13.5px] text-ink-2">{member.roles.map((r) => tl(`role.${r}`)).join(", ")}</p>
      )}
    </li>
  );
}
