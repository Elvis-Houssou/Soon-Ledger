"use client";

import { AlertTriangle, Check, Repeat, CheckCircle2, Eye, File, Layers, MoreVertical, Upload } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { Dropdown } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { relativeTime, type Task } from "@/features/tasks/queries";
import { formatBytes, openFile, proofProgress, uploadFile, useAddProof, type ProofContent, type ProofGroup, type Proofs, type Requirement } from "../queries";
import { AlternativeDialog } from "./alternative-dialog";
import { KIND_ICONS } from "./proof-groups-editor";

type People = { name: (id: string) => string };
type Propose = (requirement: Requirement, group: ProofGroup) => void;
const OPEN = ["todo", "in_progress", "changes_requested"];
const MAX_BYTES = 10 * 1024 * 1024;

/** Section « Preuves attendues » du détail : attendu, fourni, reste à fournir, groupes satisfaits. */
export function TaskProofs({ task, proofs, people, isAssignee }: { task: Task; proofs: Proofs | undefined; people: People; isAssignee: boolean }) {
  const t = useTranslations("proofs");
  const root = useRef<HTMLDivElement>(null);
  const canDeposit = isAssignee && OPEN.includes(task.status);
  const [proposing, setProposing] = useState<{ requirement: Requirement; group: ProofGroup } | null>(null);
  const onPropose: Propose | undefined = canDeposit ? (requirement, group) => setProposing({ requirement, group }) : undefined;

  useGSAP(
    () => {
      if (!proofs || prefersReducedMotion()) return;
      gsap
        .timeline()
        .from(".tp-head", { autoAlpha: 0, x: -5, duration: 0.25, stagger: 0.12 })
        .from(".tp-row", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.06, clearProps: "transform" }, 0.1)
        .from(".tp-badge", { autoAlpha: 0, scale: 0.9, duration: 0.2, ease: "back.out(1.1)", stagger: 0.04 }, 0.3);
    },
    { scope: root, dependencies: [!!proofs] },
  );

  if (!proofs) return <div className="h-24 animate-pulse rounded-input bg-surface-2" aria-label={t("loading")} />;
  if (!proofs.groups.length) return <p className="text-[14px] text-ink-3">{t("noneDirect")}</p>;

  return (
    <div ref={root} className="flex flex-col gap-3">
      {proofs.groups.map((g) => (
        <Group key={g.id} group={g} taskId={task.id} canDeposit={canDeposit} people={people} onPropose={onPropose} />
      ))}
      <ProgressBar proofs={proofs} />
      {proposing && <AlternativeDialog taskId={task.id} {...proposing} reviewer={people.name(task.created_by)} onClose={() => setProposing(null)} />}
    </div>
  );
}

const TINT = { all: "bg-[#EFF6FF]", any: "bg-[#F5F3FF]" } as const;
const ICON = { all: "text-brand", any: "text-[#7C3AED]" } as const;

function Group({ group, taskId, canDeposit, people, onPropose }: { group: ProofGroup; taskId: string; canDeposit: boolean; people: People; onPropose?: Propose }) {
  const t = useTranslations("proofs");
  const tl = useTranslations("labels");
  const el = useRef<HTMLDivElement>(null);
  const wasDone = useRef(group.done);
  // Groupe qui devient satisfait : le fond évolue, le badge apparaît (spec 7.3).
  useGSAP(
    () => {
      if (wasDone.current === group.done) return;
      wasDone.current = group.done;
      if (!group.done || prefersReducedMotion()) return;
      gsap.from(el.current?.querySelector(".tp-done") ?? [], { scale: 0.85, autoAlpha: 0, duration: 0.25, ease: "back.out(1.2)", delay: 0.1 });
    },
    { dependencies: [group.done] },
  );
  const title = tl(`mode.${group.optional ? "optional" : group.logic}`);
  const originals = group.requirements.filter((r) => r.status === "required");
  return (
    <div ref={el} className={`overflow-hidden rounded-input border transition-colors duration-300 ${group.done && !group.optional ? "border-[#BBF7D0]" : "border-line"}`}>
      <div className={`tp-head flex items-center gap-2 px-3 py-2 ${group.optional ? "bg-surface-2" : TINT[group.logic]}`}>
        <Layers className={`size-[18px] ${group.optional ? "text-ink-2" : ICON[group.logic]}`} aria-hidden />
        <span className="flex-1 text-[14.5px] font-semibold text-ink">{title}</span>
        {group.done && !group.optional && (
          <span className="tp-done inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[12.5px] font-medium text-[#166534]">
            <Check className="size-3.5" aria-hidden />
            {t("groupDone")}
          </span>
        )}
        <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-[12.5px] text-ink-2">{title}</span>
      </div>
      <ul>
        {originals.map((r) => (
          <RequirementRow
            key={r.id}
            requirement={r}
            group={group}
            taskId={taskId}
            alternatives={group.requirements.filter((a) => a.replaces_id === r.id)}
            canDeposit={canDeposit}
            people={people}
            onPropose={onPropose}
          />
        ))}
      </ul>
    </div>
  );
}

function RequirementRow({ requirement: r, group, taskId, alternatives, canDeposit, people, onPropose, nested = false }: { requirement: Requirement; group: ProofGroup; taskId: string; alternatives: Requirement[]; canDeposit: boolean; people: People; onPropose?: Propose; nested?: boolean }) {
  const t = useTranslations("proofs");
  const tl = useTranslations("labels");
  const [replacing, setReplacing] = useState(false);
  const row = useRef<HTMLLIElement>(null);
  const Icon = KIND_ICONS[r.kind];
  const latest = r.submissions[0];
  const pending = alternatives.find((a) => a.status === "proposed");
  const accepted = alternatives.find((a) => a.status === "accepted");
  const refused = alternatives.filter((a) => a.status === "refused").at(0);
  const notNeeded = !latest && !r.fulfilled && group.logic === "any" && group.done;
  const showForm = canDeposit && !notNeeded && (!latest || replacing) && !(r.fulfilled && !latest);

  // Proposition envoyée : le badge et la note apparaissent en douceur sur la ligne (écran 15, § 9).
  const seen = useRef(pending?.id);
  useGSAP(() => {
    if (!pending || seen.current === pending.id || prefersReducedMotion()) return;
    seen.current = pending.id;
    gsap.from(row.current!.querySelectorAll(".tp-pending"), { autoAlpha: 0, scale: 0.9, duration: 0.3, stagger: 0.08, ease: "back.out(1.3)" });
  }, { dependencies: [pending?.id], scope: row });

  let state: ReactNode;
  if (latest) state = <Badge tone="ok">{t("state.submitted")}</Badge>;
  else if (r.fulfilled) state = <Badge tone="ok">{t("state.replaced")}</Badge>;
  else if (notNeeded) state = <Badge tone="muted">{t("state.notNeeded")}</Badge>;
  else if (pending) state = <span className="tp-pending inline-block"><Badge tone="info">{t("state.pending")}</Badge></span>;
  else if (!showForm) state = <Badge tone="muted">{t("state.todo")}</Badge>;

  return (
    <li ref={row} className={`tp-row border-t border-line first:border-t-0 ${nested ? "bg-[#FAFBFF] pl-6" : ""}`}>
      <div className="grid gap-x-4 gap-y-2 px-3 py-2.5 sm:grid-cols-[minmax(0,220px)_auto_minmax(0,1fr)] sm:items-center">
        <div className="flex min-w-0 items-center gap-2.5">
          <Icon className="size-4 shrink-0 text-ink-2" aria-hidden />
          <span className="min-w-0 text-[14px] text-ink">
            {nested && <span className="mr-1 text-[12.5px] font-medium text-brand">{t("altPrefix")}</span>}
            {r.label}
          </span>
        </div>
        <div>{state}</div>
        <div className="flex min-w-0 items-center gap-2">
          <div className="min-w-0 flex-1">
            {latest && !replacing && <SubmittedContent requirement={r} people={people} />}
            {showForm && <DepositForm requirement={r} taskId={taskId} onDone={() => setReplacing(false)} />}
          </div>
          {latest && canDeposit && (
            <Dropdown
              align="right"
              trigger={({ open, toggle }) => (
                <button type="button" onClick={toggle} aria-expanded={open} aria-label={t("actionsOn", { label: r.label })} className="rounded p-1.5 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink">
                  <MoreVertical className="size-4" aria-hidden />
                </button>
              )}
            >
              {(close) => (
                <button type="button" role="menuitem" onClick={() => (setReplacing((v) => !v), close())} className="w-max rounded-md px-3 py-1.5 text-left text-[14px] text-ink hover:bg-surface-2">
                  {t(replacing ? "cancelNewVersion" : "newVersion")}
                </button>
              )}
            </Dropdown>
          )}
        </div>
      </div>
      {pending && (
        <p className="tp-pending mx-3 mb-2.5 rounded-input bg-[#EFF6FF] px-3 py-2 text-[13px] text-[#1E3A8A]">
          {t.rich("pendingNote", {
            name: people.name(pending.proposed_by ?? ""),
            label: pending.label,
            kind: tl(`kind.${pending.kind}`).toLowerCase(),
            reason: pending.justification ?? "",
            b: (chunks) => <strong className="font-semibold">{chunks}</strong>,
          })}
        </p>
      )}
      {onPropose && !nested && !latest && !r.fulfilled && !notNeeded && !pending && !accepted && (
        <button type="button" onClick={() => onPropose(r, group)} className="mx-3 mb-2.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand transition-colors hover:text-[#1D4ED8]">
          <Repeat className="size-3.5" aria-hidden />
          {t("propose")}
        </button>
      )}
      {refused && !pending && !accepted && (
        <p className="mx-3 mb-2.5 rounded-input bg-surface-2 px-3 py-2 text-[13px] text-ink-2">
          {t("refusedNote", { label: refused.label, reason: refused.refusal_reason ?? "" })}
        </p>
      )}
      {accepted && <ul><RequirementRow requirement={accepted} group={group} taskId={taskId} alternatives={[]} canDeposit={canDeposit} people={people} nested /></ul>}
    </li>
  );
}

function Badge({ tone, children }: { tone: "ok" | "muted" | "info"; children: ReactNode }) {
  const styles = { ok: "bg-[#DCFCE7] text-[#166534]", muted: "bg-surface-2 text-ink-2", info: "bg-[#DBEAFE] text-[#1D4ED8]" };
  return (
    <span className={`tp-badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12.5px] font-medium whitespace-nowrap ${styles[tone]}`}>
      {tone === "ok" && <Check className="size-3.5" aria-hidden />}
      {children}
    </span>
  );
}

function SubmittedContent({ requirement: r, people }: { requirement: Requirement; people: People }) {
  const t = useTranslations("proofs");
  const { orgId } = useWorkspace();
  const s = r.submissions[0];
  const meta = (
    <span className="block text-[12.5px] text-ink-2">
      {t("submittedBy", { name: people.name(s.submitted_by), when: relativeTime(s.created_at) })}
      {r.submissions.length > 1 && ` · v${r.submissions.length}`}
    </span>
  );
  if (s.url) {
    return (
      <div className="min-w-0">
        <a href={s.url} target="_blank" rel="noopener noreferrer" className="block truncate text-[14px] font-medium text-[#1D4ED8] underline-offset-4 transition-colors hover:text-brand hover:underline">
          {s.url}
        </a>
        {meta}
      </div>
    );
  }
  if (s.file) {
    const file = s.file;
    return (
      <div className="flex min-w-0 items-center gap-2.5">
        <File className="size-8 shrink-0 text-ink-3" aria-hidden />
        <div className="min-w-0 flex-1">
          <span className="block truncate text-[14px] text-ink">
            {file.filename} <span className="text-ink-2">({formatBytes(file.size)})</span>
          </span>
          {meta}
        </div>
        <Button variant="secondary" className="h-8 px-2.5 text-[13px]" onClick={() => void openFile(orgId, file.id)}>
          <Eye className="size-4" aria-hidden />
          {t("preview")}
        </Button>
      </div>
    );
  }
  if (s.text) {
    return (
      <div className="min-w-0">
        <p className="line-clamp-2 text-[14px] whitespace-pre-line text-ink">{s.text}</p>
        {meta}
      </div>
    );
  }
  return (
    <div className="min-w-0">
      <span className="text-[14px] text-ink">
        {t("checked", { count: s.checked.length })}
      </span>
      {meta}
    </div>
  );
}

function DepositForm({ requirement: r, taskId, onDone }: { requirement: Requirement; taskId: string; onDone: () => void }) {
  const t = useTranslations("proofs");
  const { orgId } = useWorkspace();
  const add = useAddProof(orgId, taskId);
  const toast = useToast();
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [checked, setChecked] = useState<string[]>([]);

  async function send(body: ProofContent) {
    try {
      await add.mutateAsync({ requirement: r.id, body });
      toast(t("added"));
      onDone();
      return true;
    } catch (error) {
      toast(errorMessage(error), "error");
      return false;
    }
  }

  if (r.kind === "file") return <FileDrop label={r.label} onUploaded={(id) => send({ file_id: id, checked: [] })} />;
  if (r.kind === "link") {
    return (
      <form className="flex gap-2" onSubmit={(e) => (e.preventDefault(), void send({ url: url.trim(), checked: [] }))}>
        <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" aria-label={t("linkFor", { label: r.label })} className="h-9 min-w-0 flex-1 rounded-input border border-line bg-surface px-3 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)]" />
        <Button type="submit" className="h-9 px-3 text-[13.5px]" loading={add.isPending} disabled={!url.trim()}>
          {t("add")}
        </Button>
      </form>
    );
  }
  if (r.kind === "text") {
    return (
      <form className="flex items-end gap-2" onSubmit={(e) => (e.preventDefault(), void send({ text: text.trim(), checked: [] }))}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={5000} placeholder={t("textPlaceholder")} aria-label={t("textFor", { label: r.label })} className="min-w-0 flex-1 resize-y rounded-input border border-line bg-surface px-3 py-2 text-[14px] text-ink outline-none placeholder:text-ink-3 focus:border-brand" />
        <Button type="submit" className="h-9 px-3 text-[13.5px]" loading={add.isPending} disabled={!text.trim()}>
          {t("add")}
        </Button>
      </form>
    );
  }
  const all = r.items.every((i) => checked.includes(i));
  return (
    <form className="flex flex-wrap items-center gap-x-4 gap-y-2" onSubmit={(e) => (e.preventDefault(), void send({ checked }))}>
      {r.items.map((item) => (
        <label key={item} className="inline-flex items-center gap-2 text-[14px] text-ink">
          <input type="checkbox" checked={checked.includes(item)} onChange={(e) => setChecked((c) => (e.target.checked ? [...c, item] : c.filter((x) => x !== item)))} className="size-4 accent-brand" />
          {item}
        </label>
      ))}
      <Button type="submit" className="h-8 px-3 text-[13px]" loading={add.isPending} disabled={!all}>
        {t("validateChecklist")}
      </Button>
    </form>
  );
}

/** Zone de dépôt : survol, glisser-déposer, progression réelle de l'envoi, erreur conservant le fichier. */
function FileDrop({ label, onUploaded }: { label: string; onUploaded: (fileId: string) => Promise<boolean> }) {
  const t = useTranslations("proofs");
  const tc = useTranslations("common");
  const { orgId } = useWorkspace();
  const zone = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  useGSAP(() => {
    if (progress === null) return;
    gsap.to(zone.current?.querySelector(".fd-bar") ?? [], { scaleX: progress, duration: prefersReducedMotion() ? 0 : 0.2, ease: "power2.out" });
  }, { dependencies: [progress] });
  useGSAP(() => {
    if (error && !prefersReducedMotion()) gsap.from(zone.current?.querySelector(".fd-error") ?? [], { autoAlpha: 0, y: -4, duration: 0.22 });
  }, { dependencies: [error] });

  async function start(f: File) {
    setFile(f);
    setError(null);
    if (f.size > MAX_BYTES) return setError(t("tooBig"));
    setProgress(0);
    try {
      const stored = await uploadFile(orgId, f, setProgress);
      const ok = await onUploaded(stored.id);
      if (!ok) setError(t("notSaved"));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setProgress(null);
    }
  }
  const sending = progress !== null;
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const f = e.dataTransfer.files[0];
    if (f && !sending) void start(f);
  };

  return (
    <div ref={zone}>
      <div
        role="button"
        tabIndex={0}
        aria-label={t("dropFor", { label })}
        aria-busy={sending}
        onClick={() => !sending && input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !sending && (e.preventDefault(), input.current?.click())}
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={`group relative flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-input border border-dashed px-3 py-2.5 text-[13.5px] transition-[border-color,background-color,transform] duration-200 hover:scale-[1.005] ${
          error ? "border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]" : over || sending ? "border-brand bg-[#EFF6FF] text-brand" : "border-[#93C5FD] text-ink-2 hover:border-brand hover:bg-[#F5F9FF] hover:text-brand"
        }`}
      >
        {sending ? (
          <>
            <span className="truncate opacity-70">{file?.name}</span>
            <span className="tabular-nums">{Math.round((progress ?? 0) * 100)}{tc("pct")}</span>
            <span className="fd-bar absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-brand" aria-hidden />
          </>
        ) : (
          <>
            <Upload className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5" aria-hidden />
            {file && error ? (
              <span className="truncate">{t("retryFile", { name: file.name })}</span>
            ) : (
              <span>
                {t.rich("dropOrBrowse", { browse: (chunks) => <span className="font-medium text-brand underline underline-offset-2">{chunks}</span> })}
              </span>
            )}
          </>
        )}
      </div>
      <input ref={input} type="file" hidden onChange={(e) => e.target.files?.[0] && void start(e.target.files[0])} accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.csv,.docx,.xlsx,.pptx" />
      {error && (
        <p role="alert" className="fd-error mt-1.5 flex items-center gap-1.5 text-[12.5px] text-[#92400E]">
          <AlertTriangle className="size-3.5" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

function ProgressBar({ proofs }: { proofs: Proofs }) {
  const t = useTranslations("proofs");
  const tc = useTranslations("common");
  const el = useRef<HTMLDivElement>(null);
  const { done, total } = proofProgress(proofs);
  const ratio = total ? done / total : 1;
  useGSAP(() => {
    gsap.to(el.current?.querySelector(".pb-fill") ?? [], { scaleX: ratio, duration: prefersReducedMotion() ? 0 : 0.45, ease: "power3.out" });
  }, { dependencies: [ratio] });
  if (!total) return null;
  return (
    <div ref={el} className="mt-1 flex items-center gap-4">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[14px] text-ink">
          {done === total && <CheckCircle2 className="size-4 text-[#16A34A]" aria-hidden />}
          <CountUp value={done} /> {t("ofRequirements", { count: total })}
        </p>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={t("requirementsMet")}>
          <div className={`pb-fill h-full origin-left scale-x-0 rounded-full ${done === total ? "bg-[#16A34A]" : "bg-brand"}`} />
        </div>
      </div>
      <span className="text-[14px] font-medium text-ink tabular-nums">
        <CountUp value={Math.round(ratio * 100)} />
        {tc("pct")}
      </span>
    </div>
  );
}

