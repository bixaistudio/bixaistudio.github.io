import type { AstroComponentFactory } from "astro/runtime/server/index.js";
import type { RouteKey } from "../i18n";
import SolutionsPage from "./SolutionsPage.astro";
import CasesIndexPage from "./CasesIndexPage.astro";
import CaseDetailPage from "./CaseDetailPage.astro";
import ConversaiqPage from "./ConversaiqPage.astro";
import AboutPage from "./AboutPage.astro";
import ContactPage from "./ContactPage.astro";

/**
 * Route key -> page component. A later task registers its page by importing the
 * component and adding ONE entry here; the route files pick it up automatically.
 *  - single-segment keys (solutions, cases, about, contact) render via src/pages/[locale]/[page].astro
 *  - two-segment keys (conversaiq, case-*) render via src/pages/[locale]/[section]/[item].astro
 * Keys not listed here are not generated. Each component receives props { locale, routeKey }.
 */
export const registry: Partial<Record<RouteKey, AstroComponentFactory>> = {
  solutions: SolutionsPage,
  about: AboutPage,
  contact: ContactPage,
  cases: CasesIndexPage,
  conversaiq: ConversaiqPage,
  "case-maver": CaseDetailPage,
  "case-passport": CaseDetailPage,
  "case-convatec": CaseDetailPage,
};

export const registeredKeys: ReadonlySet<RouteKey> = new Set(Object.keys(registry) as RouteKey[]);
