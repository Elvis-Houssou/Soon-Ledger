import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Langue : préfixe d'URL, sinon cookie NEXT_LOCALE, sinon Accept-Language, sinon français.
export default createMiddleware(routing);

export const config = {
  // Tout sauf /api (relayé vers FastAPI), /_next, /_vercel et les fichiers (favicon.ico…).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
