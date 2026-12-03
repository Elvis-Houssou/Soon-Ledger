"use client";

import { useCallback, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap";

/** Petit refus horizontal du formulaire quand la saisie ou la connexion échoue. */
export function useShake<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  // Tween court, lancé depuis un gestionnaire d'événement et qui se nettoie seul (clearProps).
  const shake = useCallback(() => {
    if (!ref.current || prefersReducedMotion()) return;
    gsap.fromTo(
      ref.current,
      { x: 0 },
      { keyframes: { x: [0, -8, 7, -5, 3, 0] }, duration: 0.42, ease: "power1.inOut", clearProps: "x" },
    );
  }, []);
  return { ref, shake };
}
