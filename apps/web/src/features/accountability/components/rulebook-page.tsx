"use client";

import { BookOpen, CalendarDays, ChevronDown, CircleCheck, Clock3, FilePen, History, Info, Layers, Pencil, Plus, Trash2, Upload, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { Flip, gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { usePeople } from "@/features/tasks/components/bits";
import { inputClass } from "@/features/tasks/components/create-task-panel";
import { formatDateTime, formatDay, isoDay } from "@/features/tasks/queries";
import {
  RULEBOOK_EDITORS,
  SEVERITIES,
  byCategory,
  useCreateDraft,
  useDeleteDraft,
  usePublishDraft,
  useRulebook,
  useUpdateDraft,
  type Rule,
  type RuleIn,
  type RulebookVersion,
  type Severity,
} from "../queries";
import { Money, SeverityBadge } from "./bits";

/** Écran 19 : le règlement en vigueur, son brouillon et ses versions. */
export function RulebookPage() {
  const t = useTranslations("rulebook");
  const tc = useTranslations("common");
  const { orgId, membership, isAdmin } = useWorkspace();
  const canEdit = membership.roles.some((r) => RULEBOOK_EDITORS.includes(r));
  const book = useRulebook(orgId);
  const create = useCreateDraft(orgId);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState(false);
  const data = book.data;

  useGSAP(
    () => {
      if (!data || editing) return;
      if (prefersReducedMotion()) return void gsap.from(root.current, { autoAlpha: 0, duration: 0.1 });
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".rb-title", { autoAlpha: 0, y: 14, duration: 0.4 }, 0.1)
        .from(".rb-pill", { autoAlpha: 0, scale: 0.9, duration: 0.3, ease: "back.out(1.3)" }, 0.22)
        .from(".rb-action", { autoAlpha: 0, y: 8, duration: 0.3, stagger: 0.06 }, 0.2)
        .from(".rb-banner", { autoAlpha: 0, y: 8, duration: 0.35 }, 0.3)
        .from(".rb-section", { autoAlpha: 0, y: 12, duration: 0.35, stagger: 0.07, clearProps: "transform" }, 0.36)
        .from(".rb-side", { autoAlpha: 0, x: 14, duration: 0.4, stagger: 0.1, clearProps: "transform" }, 0.4);
    },
    { scope: root, dependencies: [!!data, editing] },
  );

  const start = (source: "latest" | "emetis" | "empty") =>
    create.mutate(source, { onSuccess: () => setEditing(true), onError: (e) => toast(errorMessage(e), "error") });

  if (book.isError)
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-ink">{errorMessage(book.error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => book.refetch()}>
          {tc("retry")}
        </Button>
      </div>
    );
  if (!data) return <RulebookSkeleton />;
  if (editing && data.draft) return <DraftEditor draft={data.draft} onDone={() => setEditing(false)} />;

  const current = data.current;
  return (
    <div ref={root}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="rb-title text-[30px] font-bold tracking-[-0.02em] text-ink">{current ? t("titleVersion", { n: current.number }) : t("title")}</h1>
          {current?.effective_from && (
            <span className="rb-pill inline-flex h-8 items-center gap-1.5 rounded-full bg-(--c-dcfce7) px-3 text-[13.5px] font-medium text-success-text">
              <CircleCheck className="size-4" aria-hidden />
              {t("inForceSince", { date: formatDay(current.effective_from) })}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {data.history.length > 0 && (
            <Button variant="secondary" className="rb-action" onClick={() => document.getElementById("rb-versions")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" })}>
              <History className="size-4" aria-hidden />
              {t("history")}
            </Button>
          )}
          {canEdit && !data.draft && current && (
            <Button className="rb-action active:scale-[0.97]" loading={create.isPending} onClick={() => start("latest")}>
              <Plus className="size-4" aria-hidden />
              {t("prepare")}
            </Button>
          )}
        </div>
      </div>

      <p className="rb-banner mt-4 flex items-center gap-2.5 rounded-card border border-(--c-bfdbfe) bg-(--c-eff6ff) px-4 py-3 text-[14.5px] text-(--c-1e3a8a)">
        <Info className="size-5 shrink-0" aria-hidden />
        {t("frozen")}
      </p>
      {data.upcoming && (
        <p className="rb-banner mt-3 flex items-center gap-2.5 rounded-card border border-line bg-surface px-4 py-3 text-[14.5px] text-ink">
          <Clock3 className="size-5 shrink-0 text-ink-2" aria-hidden />
          {t("upcoming", { n: data.upcoming.number, date: formatDay(data.upcoming.effective_from ?? "") })}
        </p>
      )}

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-3">
          {current ? (
            byCategory(current.rules).map(([category, rules], i) => <CategorySection key={category} category={category} rules={rules} defaultOpen={i < 2} />)
          ) : (
            <NoVersion canEdit={canEdit} hasDraft={!!data.draft} pending={create.isPending} onStart={start} />
          )}
        </div>
        <div className="space-y-5">
          {data.draft && canEdit && <DraftCard draft={data.draft} canPublish={isAdmin} onEdit={() => setEditing(true)} />}
          {data.history.length > 0 && <VersionsCard versions={data.history} currentId={current?.id ?? null} />}
        </div>
      </div>
    </div>
  );
}

function CategorySection({ category, rules, defaultOpen }: { category: string; rules: Rule[]; defaultOpen: boolean }) {
  const t = useTranslations("rulebook");
  const box = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const lateness = rules.some((r) => r.late_from_days != null);

  const toggle = () => {
    const body = box.current?.querySelector(".rb-body");
    if (!body || prefersReducedMotion()) return setOpen((o) => !o);
    if (open) gsap.to(body, { height: 0, autoAlpha: 0, duration: 0.25, ease: "power2.in", onComplete: () => setOpen(false) });
    else {
      setOpen(true);
      requestAnimationFrame(() => {
        const next = box.current?.querySelector(".rb-body");
        if (!next) return;
        gsap.fromTo(next, { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.3, ease: "power2.out" });
        gsap.from(next.querySelectorAll("tbody tr"), { autoAlpha: 0, y: 6, duration: 0.22, stagger: 0.04, delay: 0.08 });
      });
    }
  };

  return (
    <section ref={box} className="rb-section overflow-hidden rounded-card border border-line bg-surface">
      <button type="button" onClick={toggle} aria-expanded={open} className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-(--c-fbfdff)">
        <Layers className="size-5 text-brand" aria-hidden />
        <span className="text-[18px] font-semibold text-ink">{category}</span>
        <span className="text-[14px] text-ink-2">{t("ruleCount", { count: rules.length })}</span>
        <ChevronDown className={`ml-auto size-5 text-ink-2 transition-[translate,scale,rotate] duration-250 ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div className="rb-body overflow-x-auto border-t border-line">
          <table className="w-full min-w-[640px] text-left text-[14px]">
            <thead>
              <tr className="text-[13px] text-ink-2">
                <th scope="col" className="px-5 py-2.5 font-medium">{t("cols.rule")}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{t("cols.severity")}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{t("cols.description")}</th>
                {lateness && <th scope="col" className="px-3 py-2.5 font-medium">{t("cols.range")}</th>}
                <th scope="col" className="px-5 py-2.5 font-medium">{t("cols.consequence")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rules.map((r) => (
                <tr key={r.id} className="transition-colors duration-150 hover:bg-(--c-fbfdff)">
                  <td className="min-w-[180px] px-5 py-3 font-semibold text-ink">{r.name}</td>
                  <td className="px-3 py-3">
                    <SeverityBadge severity={r.severity} />
                  </td>
                  <td className="px-3 py-3 text-ink-2">{r.description}</td>
                  {lateness && <td className="px-3 py-3 whitespace-nowrap text-ink">{range(r, t)}</td>}
                  <td className="px-5 py-3">
                    <span className="inline-flex rounded-md bg-surface-2 px-2 py-1 text-[13px] font-medium text-ink">{r.amount ? <Money amount={r.amount} /> : t("noAmount")}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function range(r: { late_from_days?: number | null; late_to_days?: number | null }, t: (k: string, v?: Record<string, number>) => string) {
  if (r.late_from_days == null) return "—";
  return r.late_to_days == null ? t("rangeFrom", { from: r.late_from_days }) : t("range", { from: r.late_from_days, to: r.late_to_days });
}

function NoVersion({ canEdit, hasDraft, pending, onStart }: { canEdit: boolean; hasDraft: boolean; pending: boolean; onStart: (s: "emetis" | "empty") => void }) {
  const t = useTranslations("rulebook");
  return (
    <div className="rb-section rounded-card border border-dashed border-line bg-surface px-6 py-10 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-(--c-eff6ff) text-brand">
        <BookOpen className="size-6" aria-hidden />
      </span>
      <p className="mt-3 text-[16px] font-semibold text-ink">{t("emptyTitle")}</p>
      <p className="mt-1 text-[14px] text-ink-2">{t(canEdit ? (hasDraft ? "emptyDraft" : "emptyEditor") : "emptyDetail")}</p>
      {canEdit && !hasDraft && (
        <div className="mt-4 flex flex-wrap justify-center gap-2.5">
          <Button loading={pending} onClick={() => onStart("emetis")}>
            {t("fromEmetis")}
          </Button>
          <Button variant="secondary" disabled={pending} onClick={() => onStart("empty")}>
            {t("fromEmpty")}
          </Button>
        </div>
      )}
    </div>
  );
}

function DraftCard({ draft, canPublish, onEdit }: { draft: RulebookVersion; canPublish: boolean; onEdit: () => void }) {
  const t = useTranslations("rulebook");
  const tc = useTranslations("common");
  const { orgId } = useWorkspace();
  const people = usePeople(orgId);
  const publish = usePublishDraft(orgId);
  const remove = useDeleteDraft(orgId);
  const toast = useToast();
  const box = useRef<HTMLElement>(null);
  const [confirm, setConfirm] = useState<"publish" | "delete" | null>(null);

  useGSAP(() => {
    if (confirm && !prefersReducedMotion()) gsap.from(".dc-confirm", { height: 0, autoAlpha: 0, duration: 0.25 });
  }, { scope: box, dependencies: [confirm] });

  const doPublish = () =>
    publish.mutate(draft.id, {
      onSuccess: () => {
        toast(t("published", { n: draft.number }));
        setConfirm(null);
      },
      onError: (e) => toast(errorMessage(e), "error"),
    });
  const doDelete = () => remove.mutate(draft.id, { onSuccess: () => toast(t("deleted")), onError: (e) => toast(errorMessage(e), "error") });

  return (
    <section ref={box} className="rb-side overflow-hidden rounded-card border border-line bg-surface">
      <div className="flex items-center gap-3 bg-(--c-f8fafc) px-5 py-4">
        <FilePen className="size-5 text-brand" aria-hidden />
        <h2 className="text-[19px] font-semibold text-ink">{t("draftTitle", { n: draft.number })}</h2>
        <span className="ml-auto rounded-md bg-surface-2 px-2 py-0.5 text-[12.5px] text-ink-2">{t("draft")}</span>
      </div>
      <dl className="space-y-3 px-5 py-4 text-[14px]">
        <Item icon={User} label={t("createdBy")} value={people.name(draft.created_by)} />
        <Item icon={Layers} label={t("rules")} value={t("ruleCount", { count: draft.rules.length })} />
        <Item icon={CalendarDays} label={t("effectiveFrom")} value={draft.effective_from ? formatDay(draft.effective_from) : t("notSet")} />
      </dl>
      {!draft.effective_from && canPublish && <p className="px-5 pb-3 text-[13px] text-warning-text">{t("needsDate")}</p>}
      {confirm ? (
        <div className="dc-confirm overflow-hidden border-t border-line px-5 py-4">
          <p className="text-[14px] text-ink">{t(confirm === "publish" ? "confirmPublish" : "confirmDelete", { n: draft.number })}</p>
          <div className="mt-3 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirm(null)}>
              {tc("cancel")}
            </Button>
            {confirm === "publish" ? (
              <Button loading={publish.isPending} onClick={doPublish}>
                <Upload className="size-4" aria-hidden />
                {t("publish")}
              </Button>
            ) : (
              <Button variant="danger" loading={remove.isPending} onClick={doDelete}>
                {t("delete")}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 border-t border-line px-5 py-4">
          <Button variant="secondary" onClick={onEdit}>
            <Pencil className="size-4" aria-hidden />
            {t("edit")}
          </Button>
          {canPublish ? (
            <Button onClick={() => setConfirm("publish")} disabled={!draft.rules.length || !draft.effective_from}>
              <Upload className="size-4" aria-hidden />
              {t("publish")}
            </Button>
          ) : (
            <p className="self-center text-[12.5px] leading-tight text-ink-2">{t("adminPublishes")}</p>
          )}
          <button type="button" onClick={() => setConfirm("delete")} className="col-span-2 mt-1 inline-flex items-center justify-center gap-1.5 text-[13px] text-ink-2 hover:text-ink">
            <Trash2 className="size-3.5" aria-hidden />
            {t("deleteDraft")}
          </button>
        </div>
      )}
    </section>
  );
}

function Item({ icon: Icon, label, value }: { icon: typeof User; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-5 text-ink-2" aria-hidden />
      <div>
        <dt className="text-[13px] text-ink-2">{label}</dt>
        <dd className="font-semibold text-ink">{value}</dd>
      </div>
    </div>
  );
}

function VersionsCard({ versions, currentId }: { versions: RulebookVersion[]; currentId: string | null }) {
  const t = useTranslations("rulebook");
  const { orgId } = useWorkspace();
  const people = usePeople(orgId);
  return (
    <section id="rb-versions" className="rb-side rounded-card border border-line bg-surface" aria-labelledby="versions-title">
      <h2 id="versions-title" className="flex items-center gap-3 px-5 pt-4 pb-2 text-[19px] font-semibold text-ink">
        <History className="size-5 text-brand" aria-hidden />
        {t("versions")}
      </h2>
      <ul className="space-y-2 px-3 pb-3">
        {versions.map((v) => {
          const state = v.id === currentId ? "current" : v.effective_from && v.effective_from > new Date().toISOString().slice(0, 10) ? "upcoming" : "archived";
          return (
            <li key={v.id} className="flex items-center gap-3 rounded-input bg-(--c-f8fafc) px-3 py-2.5">
              <span className="grid size-9 place-items-center rounded-lg bg-(--c-dbeafe) text-[14px] font-bold text-(--c-1d4ed8)">v{v.number}</span>
              <span className="min-w-0 flex-1 text-[13.5px]">
                <span className="block text-ink">{v.published_at ? t("publishedOn", { date: formatDateTime(v.published_at) }) : "—"}</span>
                <span className="text-ink-2">{t("by", { name: people.name(v.published_by) })}</span>
              </span>
              <span className={`rounded-md px-2 py-0.5 text-[12.5px] font-medium ${state === "current" ? "bg-(--c-dcfce7) text-success-text" : state === "upcoming" ? "bg-(--c-dbeafe) text-(--c-1d4ed8)" : "bg-surface-2 text-ink-2"}`}>
                {t(`state.${state}`)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type Row = RuleIn & { key: string };
let seq = 0;
const toRow = (r: RuleIn): Row => ({
  key: `r${++seq}`,
  category: r.category,
  name: r.name,
  severity: r.severity,
  description: r.description ?? "",
  examples: r.examples ?? [],
  amount: r.amount ?? null,
  late_from_days: r.late_from_days ?? null,
  late_to_days: r.late_to_days ?? null,
});

/** Édition du brouillon : règles par catégorie, ajout, retrait, date d'effet ; l'API valide l'ensemble. */
function DraftEditor({ draft, onDone }: { draft: RulebookVersion; onDone: () => void }) {
  const t = useTranslations("rulebook");
  const tc = useTranslations("common");
  const tl = useTranslations("labels");
  const { orgId } = useWorkspace();
  const update = useUpdateDraft(orgId);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<Row[]>(() => draft.rules.map(toRow));
  const [effective, setEffective] = useState(() => draft.effective_from ?? isoDay(new Date()));
  const [notes, setNotes] = useState(draft.notes);
  const [error, setError] = useState<string | null>(null);
  const added = useRef<string | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      if (added.current) {
        const el = root.current?.querySelector(`[data-row="${added.current}"]`);
        added.current = null;
        if (el) gsap.from(el, { autoAlpha: 0, y: -6, scale: 0.98, duration: 0.3, ease: "back.out(1.3)" });
        return;
      }
      gsap.from(".de-head > *", { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.05 });
      gsap.from(".de-row", { autoAlpha: 0, y: 8, duration: 0.25, stagger: 0.03, delay: 0.1, clearProps: "transform" });
    },
    { scope: root, dependencies: [rows.length] },
  );

  const patch = (key: string, p: Partial<RuleIn>) => setRows((list) => list.map((r) => (r.key === key ? { ...r, ...p } : r)));
  const add = (category: string) => {
    const row = toRow({ category, name: "", severity: "minor", description: "" });
    added.current = row.key;
    setRows((list) => {
      const at = list.findLastIndex((r) => r.category === category);
      return at < 0 ? [...list, row] : [...list.slice(0, at + 1), row, ...list.slice(at + 1)];
    });
  };
  const remove = (key: string) => {
    const el = root.current?.querySelector(`[data-row="${key}"]`);
    const commit = () => {
      const state = Flip.getState(root.current?.querySelectorAll(".de-row") ?? []);
      setRows((list) => list.filter((r) => r.key !== key));
      requestAnimationFrame(() => Flip.from(state, { duration: 0.3, ease: "power3.inOut", targets: root.current?.querySelectorAll(".de-row") }));
    };
    if (!el || prefersReducedMotion()) return setRows((list) => list.filter((r) => r.key !== key));
    gsap.to(el, { autoAlpha: 0, x: 12, duration: 0.2, ease: "power2.in", onComplete: commit });
  };

  const save = () => {
    setError(null);
    if (rows.some((r) => !r.name.trim() || !r.category.trim())) return setError(t("errIncomplete"));
    update.mutate(
      {
        id: draft.id,
        body: {
          effective_from: effective || null,
          notes,
          rules: rows.map((r) => ({
            category: r.category.trim(),
            name: r.name.trim(),
            severity: r.severity,
            description: r.description,
            examples: r.examples,
            amount: r.amount,
            late_from_days: r.late_from_days,
            late_to_days: r.late_to_days,
          })),
        },
      },
      {
        onSuccess: () => {
          toast(t("saved"));
          onDone();
        },
        onError: (e) => setError(errorMessage(e)),
      },
    );
  };

  const severityOptions = SEVERITIES.map((s: Severity) => ({ value: s, label: tl(`severity.${s}`) }));
  const groups = byCategory(rows);
  const [newCategory, setNewCategory] = useState("");

  return (
    <div ref={root}>
      <div className="de-head flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-bold tracking-[-0.02em] text-ink">{t("editTitle", { n: draft.number })}</h1>
          <p className="mt-1 text-[15px] text-ink-2">{t("editSubtitle")}</p>
        </div>
        <div className="flex gap-2.5">
          <Button variant="secondary" onClick={onDone} disabled={update.isPending}>
            {tc("cancel")}
          </Button>
          <Button onClick={save} loading={update.isPending} className="active:scale-[0.97]">
            {t("saveDraft")}
          </Button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-input border border-(--c-fde68a) bg-(--c-fffbeb) px-3 py-2.5 text-[14px] text-warning-text">
          {error}
        </p>
      )}

      <div className="de-head mt-5 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-[220px_minmax(0,1fr)]">
        <label className="block">
          <span className="mb-1.5 block text-[13.5px] font-semibold text-ink">{t("effectiveFrom")}</span>
          <input type="date" value={effective} required onChange={(e) => setEffective(e.target.value)} className={inputClass(!effective)} />
          <span className="mt-1 block text-[12.5px] text-ink-2">{t("effectiveHint")}</span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[13.5px] font-semibold text-ink">{t("notes")}</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={4000} placeholder={t("notesPlaceholder")} className="w-full resize-none rounded-input border border-line bg-surface px-3 py-2 text-[14px] text-ink outline-none focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)]" />
        </label>
      </div>

      <div className="mt-5 space-y-4">
        {groups.map(([category, list]) => (
          <section key={category} className="rounded-card border border-line bg-surface p-4">
            <h2 className="mb-3 flex items-center gap-2 text-[17px] font-semibold text-ink">
              <Layers className="size-5 text-brand" aria-hidden />
              {category || t("noCategory")}
              <span className="text-[14px] font-normal text-ink-2">{t("ruleCount", { count: list.length })}</span>
            </h2>
            <ul className="space-y-3">
              {list.map((r) => (
                <li key={r.key} data-row={r.key} className="de-row grid gap-3 rounded-input border border-line bg-bg p-3 md:grid-cols-[minmax(0,2fr)_150px_140px_auto]">
                  <input aria-label={t("cols.rule")} value={r.name} maxLength={200} onChange={(e) => patch(r.key, { name: e.target.value })} placeholder={t("namePlaceholder")} className={inputClass(!r.name.trim())} />
                  <SelectMenu label={t("cols.severity")} value={r.severity} options={severityOptions} onChange={(v) => patch(r.key, { severity: v })} />
                  <input
                    aria-label={t("amount")}
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={r.amount ?? ""}
                    onChange={(e) => patch(r.key, { amount: e.target.value ? Math.max(1, Number(e.target.value)) : null })}
                    placeholder={t("amount")}
                    className={inputClass(false)}
                  />
                  <button type="button" onClick={() => remove(r.key)} className="grid size-10 place-items-center rounded-button text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink" aria-label={t("removeRule", { name: r.name || "—" })}>
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                  <textarea
                    aria-label={t("cols.description")}
                    value={r.description}
                    onChange={(e) => patch(r.key, { description: e.target.value })}
                    rows={2}
                    maxLength={2000}
                    placeholder={t("descriptionPlaceholder")}
                    className="w-full resize-none rounded-input border border-line bg-surface px-3 py-2 text-[14px] text-ink outline-none focus:border-brand md:col-span-2"
                  />
                  <div className="flex items-center gap-2 text-[13px] text-ink-2 md:col-span-2">
                    <span>{t("lateRange")}</span>
                    <input aria-label={t("lateFrom")} type="number" min={1} max={365} value={r.late_from_days ?? ""} onChange={(e) => patch(r.key, { late_from_days: e.target.value ? Number(e.target.value) : null })} className={`${inputClass(false)} w-20`} />
                    <span>{t("to")}</span>
                    <input aria-label={t("lateTo")} type="number" min={1} max={365} value={r.late_to_days ?? ""} onChange={(e) => patch(r.key, { late_to_days: e.target.value ? Number(e.target.value) : null })} className={`${inputClass(false)} w-20`} />
                    <span>{t("workingDays")}</span>
                  </div>
                </li>
              ))}
            </ul>
            <Button variant="ghost" className="mt-2" onClick={() => add(category)}>
              <Plus className="size-4" aria-hidden />
              {t("addRule")}
            </Button>
          </section>
        ))}
        <form
          className="flex flex-wrap items-center gap-2 rounded-card border border-dashed border-line bg-surface p-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCategory.trim()) return;
            add(newCategory.trim());
            setNewCategory("");
          }}
        >
          <input aria-label={t("newCategory")} value={newCategory} maxLength={100} onChange={(e) => setNewCategory(e.target.value)} placeholder={t("newCategory")} className={`${inputClass(false)} max-w-xs`} />
          <Button type="submit" variant="secondary" disabled={!newCategory.trim()}>
            <Plus className="size-4" aria-hidden />
            {t("addCategory")}
          </Button>
        </form>
      </div>
    </div>
  );
}

function RulebookSkeleton() {
  const t = useTranslations("rulebook");
  return (
    <div aria-busy="true" aria-label={t("loading")}>
      <span className="sl-shimmer block h-9 w-72 rounded" />
      <span className="sl-shimmer mt-4 block h-12 w-full rounded-card" />
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="sl-shimmer block h-16 rounded-card" />
          ))}
        </div>
        <span className="sl-shimmer block h-72 rounded-card" />
      </div>
    </div>
  );
}
