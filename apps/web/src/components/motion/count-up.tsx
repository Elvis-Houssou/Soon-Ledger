"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "./gsap";

/** Compteur qui monte jusqu'à sa valeur, puis suit les changements (ex. une invitation de plus). */
export function CountUp({ value, className, format = String }: { value: number; className?: string; format?: (n: number) => string }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef({ n: 0 });
  useGSAP(
    () => {
      if (!el.current) return;
      if (prefersReducedMotion()) {
        el.current.textContent = format(value);
        return;
      }
      gsap.to(shown.current, {
        n: value,
        duration: 0.9,
        ease: "power2.out",
        onUpdate: () => {
          if (el.current) el.current.textContent = format(Math.round(shown.current.n));
        },
      });
    },
    { dependencies: [value] },
  );
  return (
    <span ref={el} className={`tabular-nums ${className ?? ""}`} aria-label={format(value)}>
      {format(0)}
    </span>
  );
}
