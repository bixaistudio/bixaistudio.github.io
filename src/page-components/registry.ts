import type { AstroComponentFactory } from "astro/runtime/server/index.js";
import type { RouteKey } from "../i18n";
import SolutionsPage from "./SolutionsPage.astro";

/**
 * Route key -> page component. A later task registers its page by importing the
 * component and adding ONE entry here; the route files pick it up automatically.
 *  - single-segment keys (solutions, cases, about, contact) render via src/pages/[locale]/[page].astro
 *  - two-segment keys (conversaiq, case-*) render via src/pages/[locale]/[section]/[item].astro
 * Keys not listed here are not generated. Each component receives props { locale }.
 */
export const registry: Partial<Record<RouteKey, AstroComponentFactory>> = {
  solutions: SolutionsPage,
};

export const registeredKeys: ReadonlySet<RouteKey> = new Set(Object.keys(registry) as RouteKey[]);
