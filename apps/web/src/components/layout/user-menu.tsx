"use client";

import { ChevronDown, LogOut, MonitorSmartphone, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { useLogout } from "@/features/auth/queries";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeSwitcher } from "./theme-switcher";
import { useWorkspace } from "./workspace";

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function UserMenu() {
  const { me, membership, slug } = useWorkspace();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const t = useTranslations("user");
  const tl = useTranslations("labels");
  const tc = useTranslations("common");
  const roles = membership.roles.map((r) => (tl.has(`role.${r}`) ? tl(`role.${r}`) : r)).join(", ");

  useGSAP(
    () => {
      if (!open || prefersReducedMotion()) return;
      gsap.from(".menu", { y: -6, scale: 0.97, autoAlpha: 0, transformOrigin: "top right", duration: 0.2 });
    },
    { scope: root, dependencies: [open] },
  );

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-3 rounded-button py-1.5 pr-2 pl-1.5 hover:bg-surface-2"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-(--c-dbeafe) text-[14px] font-semibold text-(--c-1d4ed8)">
          {initials(me.full_name)}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-[14px] leading-tight font-semibold text-ink">{me.full_name}</span>
          <span className="block text-[12.5px] leading-tight text-ink-2">{roles}</span>
        </span>
        <ChevronDown className="size-4 text-ink-2" aria-hidden />
      </button>
      {open && (
        <div role="menu" className="menu absolute right-0 mt-2 w-72 rounded-card border border-line bg-surface p-1.5 shadow-[0_12px_32px_-8px_rgb(15_23_42/0.18)]">
          <div className="border-b border-line px-3 pt-2 pb-3">
            <p className="truncate text-[14px] font-semibold text-ink">{me.full_name}</p>
            <p className="truncate text-[13px] text-ink-2">{me.email}</p>
          </div>
          <Link role="menuitem" href={`/${slug}/account`} onClick={() => setOpen(false)} className="mt-1 flex w-full items-center gap-2.5 rounded-input px-3 py-2 text-left text-[14px] text-ink hover:bg-surface-2">
            <UserRound className="size-4 text-ink-2" aria-hidden />
            {t("account")}
          </Link>
          <div className="mt-1 flex items-center justify-between gap-3 border-t border-line px-3 py-2.5">
            <span className="text-[13.5px] text-ink-2">{tc("language")}</span>
            <LocaleSwitcher />
          </div>
          <div className="flex items-center justify-between gap-3 border-b border-line px-3 pb-2.5">
            <span className="text-[13.5px] text-ink-2">{tc("theme")}</span>
            <ThemeSwitcher />
          </div>
          <button role="menuitem" type="button" onClick={() => logout.mutate(false)} className="mt-1 flex w-full items-center gap-2.5 rounded-input px-3 py-2 text-left text-[14px] text-ink hover:bg-surface-2">
            <LogOut className="size-4 text-ink-2" aria-hidden />
            {t("logout")}
          </button>
          <button role="menuitem" type="button" onClick={() => logout.mutate(true)} className="flex w-full items-center gap-2.5 rounded-input px-3 py-2 text-left text-[14px] text-ink hover:bg-surface-2">
            <MonitorSmartphone className="size-4 text-ink-2" aria-hidden />
            {t("logoutAll")}
          </button>
        </div>
      )}
    </div>
  );
}
