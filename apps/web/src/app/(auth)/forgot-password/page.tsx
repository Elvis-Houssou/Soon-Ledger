import type { Metadata } from "next";
import { ForgotForm } from "@/features/auth/components/forgot-form";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return <ForgotForm />;
}
