import type { Metadata } from "next";
import { Suspense } from "react";
import { InvitationAccept } from "@/features/auth/components/invitation-accept";

export const metadata: Metadata = { title: "Invitation", referrer: "no-referrer" };

export default function InvitationPage() {
  return (
    <Suspense>
      <InvitationAccept />
    </Suspense>
  );
}
