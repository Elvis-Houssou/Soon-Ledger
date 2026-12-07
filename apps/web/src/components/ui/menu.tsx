"use client";

import { Check, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";

/**
 * Menu déroulant animé : ouverture 200 ms (fondu, y -8 → 0, scale 0.98 → 1), fermeture 150 ms,
 * chevron qui pivote, fermeture au clic extérieur et avec Échap.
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
  const [mounted, setMounted] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const panel = root.current?.querySelector(".menu-panel");
      const reduce = prefersReducedMotion();
      gsap.to(root.current?.querySelector(".menu-chevron") ?? [], { rotate: open ? 180 : 0, duration: reduce ? 0 : 0.18, ease: "power2.inOut" });
      if (open && panel) {
        gsap.fromTo(
          panel,
          { autoAlpha: 0, y: reduce ? 0 : up ? 8 : -8, scale: reduce ? 1 : 0.98 },
          { autoAlpha: 1, y: 0, scale: 1, duration: reduce ? 0.1 : 0.2 },
        );
        gsap.from(panel.querySelectorAll("[role=option],[role=menuitem]"), { autoAlpha: 0, y: reduce ? 0 : -3, stagger: 0.02, duration: 0.16, delay: 0.04 });
      }
    },
    { scope: root, dependencies: [open, mounted] },
  );

  const close = useCallback(() => {
    const panel = root.current?.querySelector(".menu-panel");
    setOpen(false);
    if (!panel || prefersReducedMotion()) return setMounted(false);
    gsap.to(panel, { autoAlpha: 0, y: up ? 4 : -5, scale: 0.99, duration: 0.15, ease: "power2.in", onComplete: () => setMounted(false) });
  }, [up]);
  const toggle = useCallback(() => {
    if (open) return close();
    setMounted(true);
    setOpen(true);
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <div ref={root} className={`relative ${className}`}>
      {/* eslint-disable-next-line react-hooks/refs -- toggle et close ne lisent le ref que sur un événement */}
      {trigger({ open, toggle })}
      {mounted && (
        <div
          className={`menu-panel absolute z-40 min-w-full rounded-card border border-line bg-surface p-1.5 shadow-[0_12px_32px_-12px_rgb(15_23_42/0.28)] ${
            align === "right" ? "right-0" : "left-0"
          } ${up ? "bottom-full mb-2 origin-bottom" : "top-full mt-1.5 origin-top"}`}
        >
          {/* eslint-disable-next-line react-hooks/refs -- idem */}
          {children(close)}
        </div>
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
          className={`flex h-10 w-full items-center gap-2 rounded-input border bg-surface px-3 text-left text-[14px] text-ink transition-colors duration-150 hover:border-[#CBD5E1] hover:bg-bg disabled:opacity-55 ${
            open ? "border-brand bg-[#EFF6FF]" : "border-line"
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
        <ul role="listbox" aria-label={label} className="max-h-72 overflow-auto">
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
              className={`flex cursor-pointer items-center gap-2 rounded-input px-2.5 py-2 text-[14px] whitespace-nowrap outline-none transition-colors duration-150 hover:bg-[#EFF6FF] focus-visible:bg-[#EFF6FF] ${
                o.value === value ? "bg-[#DBEAFE] text-ink" : "text-ink"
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
