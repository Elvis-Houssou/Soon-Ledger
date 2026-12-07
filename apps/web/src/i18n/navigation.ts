import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Remplaçants de next/link et next/navigation qui gardent la langue dans l'URL. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
