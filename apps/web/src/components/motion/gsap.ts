"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(useGSAP, Flip);
// Courbe et durées de la charte (tokens.css : 180–320 ms, cubic-bezier(0.22, 1, 0.36, 1)).
gsap.defaults({ duration: 0.32, ease: "power3.out" });

/** Préférence système « réduire les animations » : on saute directement à l'état final. */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { Flip, gsap, useGSAP };
