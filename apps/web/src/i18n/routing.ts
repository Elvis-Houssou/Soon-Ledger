import { defineRouting } from "next-intl/routing";

// Français par défaut, sans préfixe (/acme/tasks) ; anglais préfixé (/en/acme/tasks).
export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];
