"use client";

import { useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "./gsap";

/**
 * Apparition unique d'un bloc : ses enfants marqués `data-reveal` arrivent en cascade.
 * `replayKey` rejoue l'entrée (ex. changement d'étape d'un formulaire).
 * Seuls les éléments présents au montage sont animés : un bloc affiché plus tard ne doit pas porter `gsap-hidden`.
 */
export function Reveal({
  children,
  className,
  replayKey,
  from = 12,
}: {
  children: ReactNode;
  className?: string;
  replayKey?: string | number;
  from?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      if (prefersReducedMotion()) {
        gsap.set(items, { autoAlpha: 1 });
        return;
      }
      gsap.fromTo(items, { autoAlpha: 0, y: from }, { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.4, clearProps: "transform" });
    },
    { scope: root, dependencies: [replayKey], revertOnUpdate: true },
  );
  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
