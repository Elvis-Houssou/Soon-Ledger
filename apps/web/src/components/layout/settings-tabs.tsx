"use client";

import { Database, Settings2, ShieldCheck, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Link, usePathname } from "@/i18n/navigation";
import { useWorkspace } from "./workspace";

/** Onglets des paramètres : seuls les modules livrés apparaissent. */
export function SettingsTabs() {
  const t = useTranslations("settings");
  const { slug } = useWorkspace();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const tabs = [
    { href: `/${slug}/settings/general`, label: t("general"), icon: Settings2 },
    { href: `/${slug}/settings/members`, label: t("members"), icon: Users },
    { href: `/${slug}/settings/accountability`, label: t("accountability"), icon: ShieldCheck },
    { href: `/${slug}/settings/finance`, label: t("finance"), icon: Database },
  ];
  const active = tabs.find((x) => pathname.startsWith(x.href))?.href;

  // Le soulignement part de la largeur de l'onglet actif (l'onglet précédent n'est pas connu après navigation).
  useGSAP(() => {
    if (!prefersReducedMotion()) gsap.from(".st-bar", { scaleX: 0, duration: 0.35, ease: "power3.out", delay: 0.1 });
  }, { scope: root });

  return (
    <div ref={root} role="tablist" aria-label={t("label")} className="mb-6 flex gap-6 overflow-x-auto border-b border-line">
      {tabs.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          role="tab"
          aria-selected={href === active}
          className={`relative flex shrink-0 items-center gap-2 px-1 pb-2.5 text-[15px] transition-colors duration-200 ${href === active ? "font-semibold text-brand" : "text-ink-2 hover:text-ink"}`}
        >
          <Icon className="size-4" aria-hidden />
          {label}
          {href === active && <span className="st-bar absolute inset-x-0 bottom-0 h-[3px] origin-left rounded-full bg-brand" aria-hidden />}
        </Link>
      ))}
    </div>
  );
}
