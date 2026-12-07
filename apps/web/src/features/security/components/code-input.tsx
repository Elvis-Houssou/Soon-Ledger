"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap";

const LENGTH = 6;

/** Six cases de chiffres (spec 29 §4) : passage automatique, collage d'un code complet, retour arrière. */
export function CodeInput({
  value,
  onChange,
  onComplete,
  invalid = false,
  autoFocus = false,
  disabled = false,
}: {
  value: string;
  onChange: (code: string) => void;
  onComplete?: (code: string) => void;
  invalid?: boolean;
  autoFocus?: boolean;
  disabled?: boolean;
}) {
  const t = useTranslations("security.code");
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i] ?? "");
  // Le focus de la case suivante part avant le rendu : il doit voir la valeur déjà tapée.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  const pop = (targets: Element[], stagger = 0) => {
    if (!prefersReducedMotion()) gsap.fromTo(targets, { scale: 0.85 }, { scale: 1, duration: 0.15, ease: "back.out(1.1)", stagger });
  };
  const focus = (i: number) => boxes.current[Math.max(0, Math.min(LENGTH - 1, i))]?.focus();
  const commit = (next: string) => {
    latest.current = next;
    onChange(next);
    if (next.length === LENGTH) onComplete?.(next);
  };

  const type = (i: number, raw: string) => {
    const digit = raw.replace(/\D/g, "").slice(-1);
    if (!digit) return;
    commit((latest.current.slice(0, i) + digit).slice(0, LENGTH));
    pop([boxes.current[i]!]);
    if (i < LENGTH - 1) focus(i + 1);
    else boxes.current[i]?.blur();
  };

  const key = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      // Case vide : on recule et on efface la précédente.
      const at = digits[i] ? i : i - 1;
      if (at < 0) return;
      latest.current = value.slice(0, at);
      onChange(latest.current);
      focus(at);
    } else if (e.key === "ArrowLeft") focus(i - 1);
    else if (e.key === "ArrowRight") focus(i + 1);
  };

  const paste = (e: ClipboardEvent<HTMLInputElement>) => {
    const code = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, LENGTH);
    if (!code) return;
    e.preventDefault();
    commit(code);
    pop(boxes.current.slice(0, code.length).filter(Boolean) as Element[], 0.035);
    focus(code.length);
  };

  return (
    <div role="group" aria-label={t("label")} className="flex justify-between gap-2">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          value={d}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={t("digit", { n: i + 1 })}
          aria-invalid={invalid || undefined}
          // Une case n'accepte la saisie qu'à la suite des chiffres déjà tapés.
          onFocus={() => i > latest.current.length && focus(latest.current.length)}
          onChange={(e) => type(i, e.target.value)}
          onKeyDown={(e) => key(i, e)}
          onPaste={paste}
          autoFocus={autoFocus && i === 0}
          disabled={disabled}
          className={`size-12 rounded-input border bg-surface text-center text-[22px] font-semibold text-ink tabular-nums transition-[border-color,box-shadow] duration-150 outline-none hover:border-(--c-cbd5e1) focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)] disabled:opacity-60 sm:size-14 ${invalid ? "border-danger" : "border-line"}`}
        />
      ))}
    </div>
  );
}
