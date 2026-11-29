import { es } from "./es";
import { en } from "./en";
import type { Locale } from "./routes";

export type Dictionary = typeof es;
export { es, en };
export * from "./routes";

const dictionaries: Record<Locale, Dictionary> = { es, en };

export function t(locale: Locale): Dictionary {
  return dictionaries[locale];
}
export * from "./pagePaths";
