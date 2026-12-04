import { useTranslations } from "next-intl";

export function OrDivider() {
  const t = useTranslations("ui");
  return (
    <div className="flex items-center gap-3 text-[13px] text-ink-2" role="separator">
      <span className="h-px flex-1 bg-line" />
      {t("or")}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
