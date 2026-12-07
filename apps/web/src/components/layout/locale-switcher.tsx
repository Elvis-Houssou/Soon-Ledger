"use client";

import { Languages } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const SHORT: Record<Locale, string> = { fr: "FR", en: "EN" };

/** Bascule FR / EN : même page, mêmes filtres ; le cookie NEXT_LOCALE retient le choix. */
export function LocaleSwitcher({ className = "" }: { className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const [pending, start] = useTransition();
  const query = params.toString();

  const pick = (next: Locale) => {
    if (next === locale) return;
    start(() => router.replace(query ? `${pathname}?${query}` : pathname, { locale: next, scroll: false }));
  };

  return (
    <div role="radiogroup" aria-label={t("language")} aria-busy={pending || undefined} className={`inline-flex items-center gap-1 rounded-button border border-line bg-surface p-0.5 ${className}`}>
      <Languages className="ml-1.5 size-4 text-ink-2" aria-hidden />
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={l === locale}
          lang={l}
          aria-label={t(`languages.${l}`)}
          onClick={() => pick(l)}
          className={`h-7 rounded-[7px] px-2 text-[12.5px] font-semibold transition-colors duration-200 ${l === locale ? "bg-(--c-eff6ff) text-(--c-1d4ed8)" : "text-ink-2 hover:text-ink"}`}
        >
          {SHORT[l]}
        </button>
      ))}
    </div>
  );
}
