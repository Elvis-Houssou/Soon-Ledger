"use client";

import { Check, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";

type Place = { top?: number; bottom?: number; left?: number; right?: number; minWidth: number; maxHeight: number; up: boolean };

/** Position fixe sous (ou au-dessus de) l'ancre, retournée s'il manque de place, bornée à la fenêtre. */
function place(anchor: DOMRect, align: "left" | "right", preferUp: boolean): Place {
  const gap = 6;
  const below = window.innerHeight - anchor.bottom - gap - 8;
  const above = anchor.top - gap - 8;
  const up = preferUp ? above >= 160 || above > below : below < 240 && above > below;
  return {
    ...(up ? { bottom: window.innerHeight - anchor.top + gap } : { top: anchor.bottom + gap }),
    ...(align === "right" ? { right: Math.max(8, window.innerWidth - anchor.right) } : { left: Math.max(8, anchor.left) }),
    minWidth: anchor.width,
    maxHeight: Math.min(384, Math.max(120, up ? above : below)),
    up,
  };
}

/**
 * Menu déroulant animé : ouverture 200 ms (fondu, y -8 → 0, scale 0.98 → 1), fermeture 150 ms,
 * chevron qui pivote, fermeture au clic extérieur et avec Échap.
 * Le panneau est rendu dans <body> en position fixe : aucun conteneur (overflow, transform,
 * pile de z-index) ne peut le couper ou le recouvrir, et il s'ouvre vers le haut s'il manque de place.
 */
export function Dropdown({
  trigger,
  children,
  align = "left",
  up = false,
  className = "",
}: {
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right";
  up?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Place | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const mounted = pos !== null;

  const measure = useCallback(() => {
    if (root.current) setPos(place(root.current.getBoundingClientRect(), align, up));
  }, [align, up]);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      gsap.to(root.current?.querySelector(".menu-chevron") ?? [], { rotate: open ? 180 : 0, duration: reduce ? 0 : 0.18, ease: "power2.inOut" });
      if (open && panel.current) {
        const fromBelow = pos?.up;
        gsap.fromTo(
          panel.current,
          { autoAlpha: 0, y: reduce ? 0 : fromBelow ? 8 : -8, scale: reduce ? 1 : 0.98 },
          { autoAlpha: 1, y: 0, scale: 1, duration: reduce ? 0.1 : 0.2 },
        );
        gsap.from(panel.current.querySelectorAll("[role=option],[role=menuitem]"), { autoAlpha: 0, y: reduce ? 0 : -3, stagger: 0.02, duration: 0.16, delay: 0.04 });
      }
    },
    { scope: root, dependencies: [open, mounted] },
  );

  const close = useCallback(() => {
    const el = panel.current;
    setOpen(false);
    if (!el || prefersReducedMotion()) return setPos(null);
    gsap.to(el, { autoAlpha: 0, y: el.dataset.up ? 4 : -5, scale: 0.99, duration: 0.15, ease: "power2.in", onComplete: () => setPos(null) });
  }, []);
  const toggle = useCallback(() => {
    if (open) return close();
    measure();
    setOpen(true);
  }, [open, close, measure]);

  useEffect(() => {
    if (!open) return;
    const inside = (n: Node) => root.current?.contains(n) || panel.current?.contains(n);
    const onDown = (e: MouseEvent) => !inside(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    // Le panneau suit son ancre quand la page ou un conteneur défile.
    const onMove = (e: Event) => !panel.current?.contains(e.target as Node) && measure();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", measure);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", measure);
    };
  }, [open, close, measure]);

  return (
    <div ref={root} className={`relative ${className}`}>
      {/* eslint-disable-next-line react-hooks/refs -- toggle et close ne lisent le ref que sur un événement */}
      {trigger({ open, toggle })}
      {pos &&
        createPortal(
          <div
            ref={panel}
            data-up={pos.up ? "1" : undefined}
            style={{ top: pos.top, bottom: pos.bottom, left: pos.left, right: pos.right, minWidth: pos.minWidth, maxHeight: pos.maxHeight }}
            className={`menu-panel fixed z-[58] overflow-y-auto rounded-card border border-line bg-surface p-1.5 shadow-[0_12px_32px_-12px_rgb(15_23_42/0.28)] ${pos.up ? "origin-bottom" : "origin-top"}`}
          >
            {/* eslint-disable-next-line react-hooks/refs -- idem */}
            {children(close)}
          </div>,
          document.body,
        )}
    </div>
  );
}

export type Option<T extends string> = { value: T; label: string; icon?: ReactNode };

/** Liste de choix (filtres, statut, assigné…) construite sur Dropdown. */
export function SelectMenu<T extends string>({
  value,
  options,
  onChange,
  label,
  prefix,
  icon,
  placeholder,
  align,
  up,
  className = "",
  buttonClassName = "",
  disabled,
}: {
  value: T | null;
  options: Option<T>[];
  onChange: (value: T) => void;
  label: string;
  prefix?: string;
  icon?: ReactNode;
  placeholder?: string;
  align?: "left" | "right";
  up?: boolean;
  className?: string;
  buttonClassName?: string;
  disabled?: boolean;
}) {
  const tc = useTranslations("common");
  const current = options.find((o) => o.value === value);
  return (
    <Dropdown
      align={align}
      up={up}
      className={className}
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={label}
          className={`flex h-10 w-full items-center gap-2 rounded-input border bg-surface px-3 text-left text-[14px] text-ink transition-colors duration-150 hover:border-(--c-cbd5e1) hover:bg-bg disabled:opacity-55 ${
            open ? "border-brand bg-(--c-eff6ff)" : "border-line"
          } ${buttonClassName}`}
        >
          {icon}
          {current?.icon}
          <span className={`flex-1 truncate ${current ? "" : "text-ink-3"}`}>
            {prefix ? tc("prefixed", { prefix }) : ""}
            {current?.label ?? placeholder ?? tc("select")}
          </span>
          <ChevronDown className="menu-chevron size-4 shrink-0 text-ink-2" aria-hidden />
        </button>
      )}
    >
      {(close) => (
        <ul role="listbox" aria-label={label}>
          {options.map((o) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              tabIndex={0}
              onClick={() => {
                onChange(o.value);
                close();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onChange(o.value);
                  close();
                }
              }}
              className={`flex cursor-pointer items-center gap-2 rounded-input px-2.5 py-2 text-[14px] whitespace-nowrap outline-none transition-colors duration-150 hover:bg-(--c-eff6ff) focus-visible:bg-(--c-eff6ff) ${
                o.value === value ? "bg-(--c-dbeafe) text-ink" : "text-ink"
              }`}
            >
              {o.icon}
              <span className="flex-1">{o.label}</span>
              {o.value === value && <Check className="size-4 text-brand" aria-hidden />}
            </li>
          ))}
        </ul>
      )}
    </Dropdown>
  );
}
