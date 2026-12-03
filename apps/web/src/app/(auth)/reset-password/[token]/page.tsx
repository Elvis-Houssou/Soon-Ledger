import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetForm } from "@/features/auth/components/reset-form";

export const metadata: Metadata = { title: "Nouveau mot de passe", referrer: "no-referrer" };

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
