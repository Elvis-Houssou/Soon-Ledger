"use client";

import { Menu } from "lucide-react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useMe, useSwitchOrganization } from "@/features/auth/queries";
import { errorMessage } from "@/lib/api";
import { Sidebar } from "./sidebar";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { TwoFactorGate } from "@/features/security/components/two-factor-gate";
import { UserMenu } from "./user-menu";
import { WorkspaceContext, type Workspace } from "./workspace";
import { useRouter } from "@/i18n/navigation";

/**
 * Enveloppe de l'espace d'une organisation (/[org]/…).
 * Vérifie la session, aligne l'organisation active du JWT sur celle de l'URL, puis affiche la navigation.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { org: slug } = useParams<{ org: string }>();
  const router = useRouter();
  const me = useMe();
  const switchOrg = useSwitchOrganization();
  const t = useTranslations("shell");
  const tn = useTranslations("nav");
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Codes de secours tout juste créés : l'écran d'activation reste affiché le temps de les noter.
  const [freshCodes, setFreshCodes] = useState<string[] | null>(null);

  const membership = me.data?.memberships.find((m) => m.organization_slug === slug) ?? null;
  const needsSwitch = !!me.data && !!membership && me.data.active_organization_id !== membership.organization_id;

  useEffect(() => {
    if (me.data === null) router.replace("/login");
  }, [me.data, router]);

  // La mutation reste « en cours » jusqu'au rechargement de /me (onSuccess attend l'invalidation) : pas de double appel.
  const { mutate, isPending, isError } = switchOrg;
  useEffect(() => {
    if (needsSwitch && !isPending && !isError) mutate(membership.organization_id);
  }, [needsSwitch, isPending, isError, mutate, membership]);

  if (me.isError) return <FullPageMessage title={t("unreachable")} detail={errorMessage(me.error)} retry={() => me.refetch()} />;
  if (switchOrg.isError) return <FullPageMessage title={t("switchFailed")} detail={errorMessage(switchOrg.error)} retry={() => switchOrg.reset()} />;
  if (!me.data || needsSwitch) return <FullPageLoader />;
  if (!membership) {
    return (
      <FullPageMessage
        title={t("orgNotFound")}
        detail={t("orgNotFoundDetail")}
        action={{ label: t("backHome"), onClick: () => router.replace("/") }}
      />
    );
  }

  if (me.data.two_factor_required || freshCodes)
    return <TwoFactorGate codes={freshCodes} onCodes={setFreshCodes} onDone={() => setFreshCodes(null)} />;

  const workspace: Workspace = {
    me: me.data,
    membership,
    orgId: membership.organization_id,
    slug,
    isAdmin: membership.roles.includes("admin"),
  };

  return (
    <WorkspaceContext value={workspace}>
      <div className="min-h-dvh lg:pl-[260px]">
        <Sidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-[rgb(248_250_252/0.85)] px-4 backdrop-blur sm:px-8">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="-ml-2 rounded-button p-2 text-ink-2 hover:bg-surface-2 hover:text-ink lg:hidden"
            aria-label={tn("open")}
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <div className="flex-1" />
          <NotificationBell />
          <UserMenu />
        </header>
        <main className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-8">{children}</main>
      </div>
    </WorkspaceContext>
  );
}

function FullPageLoader() {
  const t = useTranslations("common");
  return (
    <div className="flex min-h-dvh items-center justify-center text-brand" aria-busy="true" aria-label={t("loading")}>
      <Spinner className="size-6" />
    </div>
  );
}

function FullPageMessage({
  title,
  detail,
  retry,
  action,
}: {
  title: string;
  detail: string;
  retry?: () => void;
  action?: { label: string; onClick: () => void };
}) {
  const t = useTranslations("common");
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <h1 className="text-[22px] font-semibold text-ink">{title}</h1>
      <p className="mt-2 max-w-[48ch] text-ink-2">{detail}</p>
      <div className="mt-6">
        {retry && <Button onClick={retry}>{t("retry")}</Button>}
        {action && <Button onClick={action.onClick}>{action.label}</Button>}
      </div>
    </div>
  );
}
