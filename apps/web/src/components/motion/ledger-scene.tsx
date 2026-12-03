"use client";

import { useRef, useState } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "./gsap";

type Tone = "done" | "watch" | "info";
type Entry = { time: string; text: string; status: string; tone: Tone };

// Illustration du produit : le registre où chaque engagement s'inscrit et se vérifie.
const ENTRIES: Entry[] = [
  { time: "08:42", text: "Awa K. a livré « Maquettes du module paiements »", status: "Livrée", tone: "info" },
  { time: "09:15", text: "Revue validée par Marc K., 3 preuves jointes", status: "Validée", tone: "done" },
  { time: "10:03", text: "Retard signalé sur « Rapport mensuel »", status: "24 h pour justifier", tone: "watch" },
  { time: "11:30", text: "Décision rendue par 2 décideurs", status: "Avertissement", tone: "watch" },
  { time: "14:12", text: "Blocage levé : accès à l'environnement de test", status: "Résolu", tone: "done" },
  { time: "15:20", text: "Yao N. a soumis « Intégration Mobile Money »", status: "À revoir", tone: "info" },
  { time: "16:47", text: "Justification acceptée, aucune sanction", status: "Clos", tone: "done" },
  { time: "17:05", text: "Objectif de la semaine atteint à 92 %", status: "Atteint", tone: "done" },
];

const VISIBLE = 5;
const ROW = 60; // hauteur d'une ligne du registre, en px
const TICK = 3600;

const toneClass: Record<Tone, string> = {
  done: "bg-[rgb(16_185_129/0.14)] text-[#6EE7B7]",
  watch: "bg-[rgb(245_158_11/0.14)] text-[#FCD34D]",
  info: "bg-[rgb(96_165_250/0.14)] text-[#93C5FD]",
};

/** Écrit une ligne : le trait cyan passe, le texte apparaît derrière lui, puis le statut se pose. */
function writeRow(row: Element, at = 0, tl = gsap.timeline()) {
  const q = gsap.utils.selector(row);
  tl.set(row, { autoAlpha: 1 }, at)
    .fromTo(q(".pen"), { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: 0.55, ease: "power2.inOut" }, at)
    .fromTo(
      q(".text"),
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", duration: 0.55, ease: "power2.inOut" },
      at,
    )
    .fromTo(q(".time"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, at)
    .fromTo(q(".link"), { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: "power1.out" }, at)
    .to(q(".pen"), { autoAlpha: 0, duration: 0.25 }, at + 0.5)
    .fromTo(
      q(".pill"),
      { autoAlpha: 0, scale: 0.7 },
      { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" },
      at + 0.45,
    );
  return tl;
}

export function LedgerScene() {
  const root = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState(0);
  const introDone = useRef(false);

  const rows = Array.from({ length: VISIBLE }, (_, i) => ({
    key: start + i,
    entry: ENTRIES[(start + i) % ENTRIES.length],
  }));

  // Ouverture : les lignes du registre se tracent, puis les entrées s'écrivent une à une.
  useGSAP(
    (_, contextSafe) => {
      if (prefersReducedMotion()) {
        gsap.set(".row, .intro", { autoAlpha: 1 });
        return;
      }
      const tl = gsap.timeline({ onComplete: () => (introDone.current = true) });
      tl.fromTo(".intro", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.6 })
        .fromTo(".rule", { scaleX: 0 }, { scaleX: 1, stagger: 0.06, duration: 0.6, ease: "power2.inOut" }, 0.2);
      gsap.utils.toArray<Element>(".row").forEach((row, i) => writeRow(row, 0.7 + i * 0.45, tl));

      // Ensuite, une nouvelle entrée toutes les quelques secondes : le registre défile d'une ligne.
      const advance = contextSafe!(() => {
        if (!introDone.current || document.hidden) return;
        gsap.to(".list", {
          y: -ROW,
          duration: 0.6,
          ease: "power2.inOut",
          onComplete: () => setStart((s) => s + 1),
        });
        gsap.to(".row:first-child", { autoAlpha: 0, duration: 0.4 });
      });
      const timer = window.setInterval(advance, TICK);
      return () => window.clearInterval(timer);
    },
    { scope: root },
  );

  // À chaque défilement : on remet la liste en place (avant affichage) et on écrit la nouvelle ligne.
  useGSAP(
    () => {
      if (start === 0) return;
      gsap.set(".list", { y: 0 });
      gsap.set(".row", { autoAlpha: 1 });
      const last = root.current?.querySelector(".row:last-child");
      if (last) writeRow(last);
    },
    { scope: root, dependencies: [start] },
  );

  return (
    <div ref={root} className="relative flex h-full flex-col justify-between overflow-hidden p-12 text-white">
      {/* Halo de marque, discret, derrière le registre */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -bottom-40 size-[520px] rounded-full bg-[radial-gradient(circle,rgb(37_99_235/0.35),transparent_65%)]"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- PNG du kit, déjà dimensionné */}
      <img src="/logo-inverse.png" alt="SOON LEDGER" width={1427} height={364} className="intro gsap-hidden h-9 w-auto self-start" />

      <div className="relative">
        <h2 className="intro gsap-hidden max-w-[22ch] text-[34px] leading-[1.15] font-semibold tracking-[-0.02em]">
          Chaque engagement est inscrit, revu et tracé.
        </h2>
        <p className="intro gsap-hidden mt-4 max-w-[46ch] text-[15px] leading-relaxed text-[#94A3B8]">
          Tâches, revues, manquements et décisions : tout ce qui compte pour votre équipe reste dans un registre que
          personne ne peut réécrire.
        </p>

        <div
          className="relative mt-10 overflow-hidden rounded-card border border-[#1E2A3D] bg-[rgb(17_24_39/0.6)]"
          style={{ height: ROW * VISIBLE }}
          aria-hidden
        >
          {/* Les lignes réglées du registre */}
          {Array.from({ length: VISIBLE }, (_, i) => (
            <span
              key={i}
              className="rule absolute inset-x-0 h-px origin-left bg-[#1E2A3D]"
              style={{ top: ROW * (i + 1) - 1 }}
            />
          ))}
          <ol className="list relative">
            {rows.map(({ key, entry }) => (
              <li key={key} className="row gsap-hidden relative flex items-center gap-4 px-5" style={{ height: ROW }}>
                <span className="time w-11 shrink-0 text-[12.5px] tabular-nums text-[#64748B]">{entry.time}</span>
                {/* Maillon de la chaîne d'audit : chaque entrée est liée à la précédente */}
                <span className="relative flex h-full w-2 shrink-0 justify-center">
                  <span className="link absolute inset-y-0 w-px origin-top bg-[#273449]" />
                  <span className="relative z-10 mt-[26px] size-2 rounded-full bg-[#22D3EE] shadow-[0_0_10px_#22D3EE]" />
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="text block truncate text-[14px] text-[#E2E8F0]">{entry.text}</span>
                  <span className="pen absolute -bottom-1 left-0 h-[2px] w-full origin-left rounded bg-[#22D3EE]" />
                </span>
                <span className={`pill shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium ${toneClass[entry.tone]}`}>
                  {entry.status}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <p className="intro gsap-hidden relative text-[13px] text-[#64748B]">
        Journal d&apos;audit chaîné : chaque entrée scelle la précédente.
      </p>
    </div>
  );
}
