"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";

export type Segment<T extends string> = { value: T; label: string; icon?: ReactNode; badge?: ReactNode };

/**
 * Choix exclusif avec un repère bleu qui glisse vers l'élément actif (240 ms, power2.inOut) ;
 * l'icône de l'élément choisi rebondit légèrement. Clavier : flèches gauche / droite.
 */
export function Segmented<T extends string>({
  value,
  items,
  onChange,
  label,
  className = "",
  itemClassName = "",
  inactiveClassName = "border-line bg-transparent",
}: {
  value: T;
  items: Segment<T>[];
  onChange: (value: T) => void;
  label: string;
  className?: string;
  itemClassName?: string;
  inactiveClassName?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const placed = useRef(false);

  useGSAP(
    () => {
      const target = root.current?.querySelector<HTMLElement>(`[data-value="${value}"]`);
      const indicator = root.current?.querySelector<HTMLElement>(".seg-indicator");
      if (!target || !indicator) return;
      const instant = !placed.current || prefersReducedMotion();
      placed.current = true;
      gsap.to(indicator, {
        x: target.offsetLeft,
        width: target.offsetWidth,
        borderRadius: getComputedStyle(target).borderRadius,
        autoAlpha: 1,
        duration: instant ? 0 : 0.24,
        ease: "power2.inOut",
      });
      if (!instant) gsap.fromTo(target.querySelector("svg"), { scale: 1 }, { scale: 1.08, duration: 0.09, yoyo: true, repeat: 1, ease: "back.out(1.3)" });
    },
    { scope: root, dependencies: [value, items.length] },
  );

  // Un badge qui apparaît (ex. « En retard 3 ») élargit un onglet : le repère se recale sans animation.
  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      const target = box.querySelector<HTMLElement>("[aria-selected=true]");
      const indicator = box.querySelector<HTMLElement>(".seg-indicator");
      if (target && indicator && !gsap.isTweening(indicator)) gsap.set(indicator, { x: target.offsetLeft, width: target.offsetWidth });
    });
    box.querySelectorAll(".seg-item").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items.length]);

  return (
    <div
      ref={root}
      role="tablist"
      aria-label={label}
      className={`relative flex items-center gap-2 ${className}`}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const i = items.findIndex((it) => it.value === value);
        const next = items[(i + (e.key === "ArrowRight" ? 1 : items.length - 1)) % items.length];
        onChange(next.value);
        root.current?.querySelector<HTMLElement>(`[data-value="${next.value}"]`)?.focus();
      }}
    >
      <span aria-hidden className="seg-indicator invisible absolute top-0 left-0 h-full rounded-button bg-brand shadow-[0_6px_16px_-8px_rgb(37_99_235/0.8)]" />
      {items.map((it) => {
        const active = it.value === value;
        return (
          <button
            key={it.value}
            type="button"
            role="tab"
            data-value={it.value}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(it.value)}
            className={`seg-item relative z-10 flex h-10 items-center gap-2 rounded-button border px-4 text-[14.5px] font-medium transition-colors duration-200 ${
              active ? "border-transparent text-white" : `${inactiveClassName} text-ink hover:bg-(--c-eff6ff)`
            } ${itemClassName}`}
          >
            {it.icon}
            {it.label}
            {it.badge}
          </button>
        );
      })}
    </div>
  );
}
