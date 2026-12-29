import type { RouteKey } from "../i18n";
import SolutionsPage from "./SolutionsPage.astro";
import AssessmentPage from "./AssessmentPage.astro";
import WhatsappPage from "./WhatsappPage.astro";
import CasesIndexPage from "./CasesIndexPage.astro";
import CaseDetailPage from "./CaseDetailPage.astro";
import ConversaiqPage from "./ConversaiqPage.astro";
import AboutPage from "./AboutPage.astro";
import ContactPage from "./ContactPage.astro";
import GovernancePage from "./GovernancePage.astro";
import StepPage from "./StepPage.astro";

/** Structural type for an imported .astro component (avoids Astro internals). */
type PageComponent = (props: any) => unknown;

/**
 * Route key -> page component. To add a page: create the component, import it
 * here and add ONE entry (plus its route key in the i18n route map); the route files pick it up.
 *  - single-segment keys (solutions, assessment, whatsapp, cases, about, contact, governance, architecture, data) render via src/pages/[locale]/[page].astro
 *  - two-segment keys (conversaiq, case-*) render via src/pages/[locale]/[section]/[item].astro
 * Keys not listed here are not generated. Each component receives props { locale, routeKey }.
 */
export const registry: Partial<Record<RouteKey, PageComponent>> = {
  solutions: SolutionsPage,
  assessment: AssessmentPage,
  whatsapp: WhatsappPage,
  about: AboutPage,
  contact: ContactPage,
  governance: GovernancePage,
  architecture: StepPage,
  data: StepPage,
  cases: CasesIndexPage,
  conversaiq: ConversaiqPage,
  "case-maver": CaseDetailPage,
  "case-passport": CaseDetailPage,
  "case-convatec": CaseDetailPage,
};

export const registeredKeys: ReadonlySet<RouteKey> = new Set(Object.keys(registry) as RouteKey[]);
