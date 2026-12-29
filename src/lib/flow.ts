import { localePath, t, type Locale, type RouteKey } from "../i18n";

/** Address of a step seen from outside Services: its own page if it has one, otherwise its Services section. */
export function stepHref(step: { id: string; page?: RouteKey }, locale: Locale): string {
  return step.page ? localePath(step.page, locale) : `${localePath("solutions", locale)}#${step.id}`;
}

/** The step after the one whose page is `page`; undefined after the last. */
export function nextStep(page: RouteKey, locale: Locale): { name: string; href: string } | undefined {
  const steps: readonly { id: string; name: string; page?: RouteKey }[] = t(locale).flow.steps;
  const i = steps.findIndex((s) => s.page === page);
  const next = i >= 0 ? steps[i + 1] : undefined;
  return next && { name: next.name, href: stepHref(next, locale) };
}
