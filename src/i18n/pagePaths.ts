import { locales, routes, type Locale, type RouteKey } from "./routes";

/**
 * Static-path helpers for dynamic routes.
 * - `pagePaths(key)`: single-segment keys -> params { locale, slug } (route `[locale]/[page]`).
 * - `pagePaths2(key)`: two-segment keys -> params { locale, section, item } (route `[locale]/[section]/[item]`).
 * - `registeredPaths*`: same, but across several keys, skipping keys absent from the registry
 *   and adding `routeKey` to props so the route file knows what to render.
 */
export interface SinglePath {
  params: { locale: Locale; slug: string };
  props: { locale: Locale };
}
export interface DoublePath {
  params: { locale: Locale; section: string; item: string };
  props: { locale: Locale };
}

function segments(key: RouteKey, locale: Locale): string[] {
  return routes[key][locale].split("/").filter(Boolean);
}

export function pagePaths(key: RouteKey): SinglePath[] {
  return locales.map((locale) => {
    const seg = segments(key, locale);
    if (seg.length !== 1) throw new Error(`pagePaths: "${key}" is not a single-segment route`);
    return { params: { locale, slug: seg[0] }, props: { locale } };
  });
}

export function pagePaths2(key: RouteKey): DoublePath[] {
  return locales.map((locale) => {
    const seg = segments(key, locale);
    if (seg.length !== 2) throw new Error(`pagePaths2: "${key}" is not a two-segment route`);
    return { params: { locale, section: seg[0], item: seg[1] }, props: { locale } };
  });
}

export function registeredPaths(keys: RouteKey[], registered: ReadonlySet<RouteKey>) {
  return keys
    .filter((k) => registered.has(k))
    .flatMap((k) => pagePaths(k).map((p) => ({ params: p.params, props: { ...p.props, routeKey: k } })));
}

export function registeredPaths2(keys: RouteKey[], registered: ReadonlySet<RouteKey>) {
  return keys
    .filter((k) => registered.has(k))
    .flatMap((k) => pagePaths2(k).map((p) => ({ params: p.params, props: { ...p.props, routeKey: k } })));
}
