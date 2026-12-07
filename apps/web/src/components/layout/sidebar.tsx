"use client";

import { BookOpen, Building2, CalendarDays, Database, Check, ChevronsUpDown, ClipboardCheck, LayoutDashboard, ScrollText, Settings, ShieldCheck, SquareCheckBig, Folder, Users, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { useFinanceSettings } from "@/features/finance/queries";
import { useWorkspace } from "./workspace";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

/** Seuls les modules livrés apparaissent ; les suivants s'ajoutent sprint après sprint. */
function navItems(slug: string, t: (key: string) => string, finance: boolean) {
  return [
    { href: `/${slug}`, label: t("overview"), icon: LayoutDashboard },
    { href: `/${slug}/tasks`, label: t("tasks"), icon: SquareCheckBig },
    { href: `/${slug}/projects`, label: t("projects"), icon: Folder },
    { href: `/${slug}/reviews`, label: t("reviews"), icon: ClipboardCheck },
    { href: `/${slug}/meetings`, label: t("meetings"), icon: CalendarDays },
    { href: `/${slug}/accountability`, label: t("accountability"), icon: ShieldCheck },
    { href: `/${slug}/rulebook`, label: t("rulebook"), icon: BookOpen },
    { href: `/${slug}/audit`, label: t("audit"), icon: ScrollText },
    // Le module financier n'apparaît que s'il est activé (désactivé par défaut).
    ...(finance ? [{ href: `/${slug}/finance`, label: t("finance"), icon: Database }] : []),
    { href: `/${slug}/settings/members`, label: t("members"), icon: Users },
    { href: `/${slug}/settings/general`, label: t("settings"), icon: Settings },
  ];
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { slug, orgId, membership } = useWorkspace();
  const t = useTranslations("nav");
  // Activé : visible de tous. Désactivé : seuls Admin et Décideurs le voient (l'Admin peut l'activer depuis la page).
  const privileged = membership.roles.some((r) => r === "admin" || r === "decider");
  const finance = (useFinanceSettings(orgId).data?.enabled ?? false) || privileged;
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const items = navItems(slug, t, finance);
  // Les autres onglets des paramètres (sauf Membres, entrée dédiée) allument « Paramètres ».
  const activeHref =
    // La vue d'ensemble (/slug) préfixe toutes les pages : elle ne s'allume que sur son adresse exacte.
    items.findLast((i) => pathname === i.href || (i.href !== `/${slug}` && pathname.startsWith(`${i.href}/`)))?.href ??
    (pathname.startsWith(`/${slug}/settings/`) ? `/${slug}/settings/general` : undefined);

  // Le repère bleu glisse vers l'entrée active : on voit d'où l'on vient et où l'on va.
  useGSAP(
    () => {
      const target = root.current?.querySelector<HTMLElement>(`[data-href="${activeHref}"]`);
      const indicator = root.current?.querySelector<HTMLElement>(".indicator");
      if (!target || !indicator) return;
      const first = indicator.dataset.ready !== "1";
      indicator.dataset.ready = "1";
      gsap.to(indicator, {
        y: target.offsetTop,
        height: target.offsetHeight,
        autoAlpha: 1,
        duration: first || prefersReducedMotion() ? 0 : 0.36,
        ease: "power3.inOut",
      });
    },
    // finance : l'entrée Finance arrive après chargement et décale celles du dessous.
    { scope: root, dependencies: [activeHref, finance] },
  );

  // Ouverture unique : les entrées de navigation arrivent en cascade.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".nav-item", { x: -10, autoAlpha: 0, stagger: 0.05, duration: 0.4, delay: 0.1 });
    },
    { scope: root },
  );

  // Tiroir mobile : glisse depuis la gauche, le fond s'assombrit. Sur grand écran, rien ne bouge.
  const firstRun = useRef(true);
  useGSAP(
    () => {
      const duration = firstRun.current || prefersReducedMotion() ? 0 : 0.3;
      firstRun.current = false;
      const mm = gsap.matchMedia();
      mm.add("(max-width: 1023px)", () => {
        gsap.fromTo(".panel", { xPercent: open ? -100 : 0 }, { xPercent: open ? 0 : -100, duration, ease: open ? "power3.out" : "power2.in" });
        gsap.fromTo(".scrim", { autoAlpha: open ? 0 : 1 }, { autoAlpha: open ? 1 : 0, duration });
      });
    },
    { scope: root, dependencies: [open], revertOnUpdate: true },
  );

  // Fermer le tiroir après navigation et avec Échap.
  useEffect(() => onClose(), [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div ref={root}>
      <div
        className="scrim invisible fixed inset-0 z-30 bg-[rgb(11_18_32/0.5)] opacity-0 lg:hidden"
        onClick={onClose}
        aria-hidden
      />
      <nav
        aria-label={t("main")}
        className="panel fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col bg-navy px-3 py-6 text-[#CBD5E1]"
      >
        <div className="mb-8 flex items-center justify-between px-3">
          <Link href={`/${slug}`} aria-label={t("homeLabel")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- PNG du kit, déjà dimensionné */}
            <img src="/logo-inverse.png" alt="" width={1427} height={364} className="h-8 w-auto" />
          </Link>
          <button type="button" onClick={onClose} className="rounded-md p-1.5 hover:bg-[#1A2333] lg:hidden" aria-label={t("close")}>
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <ul className="relative flex-1 space-y-1">
          <span aria-hidden className="indicator invisible absolute inset-x-0 top-0 rounded-button bg-brand shadow-[0_6px_20px_-6px_rgb(37_99_235/0.7)]" />
          {items.map(({ href, label, icon: Icon }) => {
            const active = href === activeHref;
            return (
              <li key={href} data-href={href} className="nav-item relative">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-11 items-center gap-3 rounded-button px-3 text-[14.5px] font-medium transition-colors duration-200 ${
                    active ? "text-white" : "hover:bg-[#1A2333] hover:text-white"
                  }`}
                >
                  <Icon className="size-[18px]" aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <OrganizationSwitcher />
      </nav>
    </div>
  );
}

function OrganizationSwitcher() {
  const { me, membership } = useWorkspace();
  const t = useTranslations("nav");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const others = me.memberships.length > 1;

  useGSAP(
    () => {
      if (!open || prefersReducedMotion()) return;
      gsap.from(menu.current, { y: 8, autoAlpha: 0, duration: 0.22 });
    },
    { dependencies: [open] },
  );

  return (
    <div className="relative mt-4">
      {open && (
        <div ref={menu} role="menu" className="absolute inset-x-0 bottom-full mb-2 rounded-card border border-[#273449] bg-[#111827] p-1.5 shadow-xl">
          {me.memberships.map((m) => (
            <button
              key={m.organization_id}
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                if (m.organization_id !== membership.organization_id) router.push(`/${m.organization_slug}`);
              }}
              className="flex w-full items-center gap-2 rounded-input px-2.5 py-2 text-left text-[14px] hover:bg-[#1A2333]"
            >
              <span className="flex-1 truncate">{m.organization_name}</span>
              {m.organization_id === membership.organization_id && <Check className="size-4 text-cyan" aria-label={t("activeOrg")} />}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        disabled={!others}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={others ? open : undefined}
        aria-haspopup={others ? "menu" : undefined}
        className="flex w-full items-center gap-3 rounded-button bg-[#111827] px-3 py-3 text-left text-[14px] text-white enabled:hover:bg-[#1A2333]"
      >
        <Building2 className="size-[18px] text-[#94A3B8]" aria-hidden />
        <span className="flex-1 truncate">{membership.organization_name}</span>
        {others && <ChevronsUpDown className="size-4 text-[#94A3B8]" aria-hidden />}
      </button>
    </div>
  );
}
