import { routing, type Locale } from "./routing";

/** Langue active côté navigateur (attribut lang posé par le layout racine). */
export function currentLocale(): Locale {
  if (typeof document === "undefined") return routing.defaultLocale;
  return document.documentElement.lang === "en" ? "en" : "fr";
}

/** Locale Intl des dates et nombres : jour-mois en anglais aussi (clients africains et européens). */
export function intlLocale(): string {
  return currentLocale() === "en" ? "en-GB" : "fr-FR";
}
