"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap";

type Theme = "light" | "dark" | "system";
const KEY = "sl-theme";
const OPTIONS = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
] as const;

/** Script lancé avant l'affichage (dans <head>) : pas de flash clair au chargement en mode sombre. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${KEY}");var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light"}catch(e){}`;

function apply(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

/** Clair / Sombre / Système : le choix est retenu sur cet appareil. */
export function ThemeSwitcher() {
  const t = useTranslations("common");
  const [theme, setTheme] = useState<Theme>(() => (typeof window === "undefined" ? "system" : ((localStorage.getItem(KEY) as Theme | null) ?? "system")));

  // « Système » suit le réglage de l'appareil, même s'il change pendant la session.
  useEffect(() => {
    if (theme !== "system") return;
    const media = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const pick = (next: Theme, button: HTMLElement) => {
    setTheme(next);
    localStorage.setItem(KEY, next);
    // Fondu bref de toute la page pendant le changement de couleurs (sauf mouvement réduit).
    if (prefersReducedMotion()) return apply(next);
    gsap.fromTo(document.body, { opacity: 0.6 }, { opacity: 1, duration: 0.3, ease: "power2.out", clearProps: "opacity" });
    gsap.fromTo(button.querySelector("svg"), { rotate: -90, scale: 0.6 }, { rotate: 0, scale: 1, duration: 0.35, ease: "back.out(1.6)" });
    apply(next);
  };

  return (
    <div role="radiogroup" aria-label={t("theme")} className="inline-flex items-center gap-1 rounded-button border border-line bg-surface p-0.5">
      {OPTIONS.map(({ value, icon: Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={theme === value}
          aria-label={t(`themes.${value}`)}
          title={t(`themes.${value}`)}
          onClick={(e) => pick(value, e.currentTarget)}
          className={`grid h-7 w-8 place-items-center rounded-[7px] transition-colors duration-200 ${theme === value ? "bg-(--c-eff6ff) text-(--c-1d4ed8)" : "text-ink-2 hover:text-ink"}`}
        >
          <Icon className="size-4" aria-hidden />
        </button>
      ))}
    </div>
  );
}
