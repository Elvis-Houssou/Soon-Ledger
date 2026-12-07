import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/login-form";

// Titre dans la langue de l'URL (segment racine [locale], lu par next-intl).
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("login") };
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
