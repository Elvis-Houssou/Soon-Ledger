"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Spinner } from "@/components/ui/spinner";
import { activeMembership, useMe } from "@/features/auth/queries";
import { useRouter } from "@/i18n/navigation";

/** Point d'entrée (et retour de Google) : vers l'espace de l'organisation active, ou la connexion. */
export default function Home() {
  const router = useRouter();
  const me = useMe();
  const t = useTranslations("common");
  useEffect(() => {
    if (me.isPending) return;
    const active = me.data ? activeMembership(me.data) ?? me.data.memberships[0] : null;
    router.replace(active ? `/${active.organization_slug}` : "/login");
  }, [me.isPending, me.data, router]);
  return (
    <div className="flex min-h-dvh items-center justify-center text-brand" aria-busy="true" aria-label={t("loading")}>
      <Spinner className="size-6" />
    </div>
  );
}
