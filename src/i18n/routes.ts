export type Locale = "es" | "en";
export type RouteKey =
  | "home"
  | "solutions"
  | "assessment"
  | "whatsapp"
  | "conversaiq"
  | "cases"
  | "case-maver"
  | "case-passport"
  | "case-convatec"
  | "about"
  | "contact"
  | "blog"
  | "governance"
  | "architecture"
  | "data";

export const locales: Locale[] = ["es", "en"];
export const defaultLocale: Locale = "es";

export const site = {
  url: "https://bixaistudio.com",
  email: "eduardo.toledo@bixaistudio.com",
  linkedin: "https://www.linkedin.com/company/bixaistudio",
  /** The company's GitHub account; used only in structured data. */
  github: "https://github.com/bixaistudio",
  /** WhatsApp number in wa.me format (country code, no plus or spaces). */
  whatsapp: "573166182161",
  whatsappDisplay: "+57 316 6182161",
  /** Where the company is based; shown in the footer and contact page, and in structured data. */
  location: { city: "Bogotá", country: "Colombia", countryCode: "CO" },
  /** Year the company started; shown in the About intro and in structured data. */
  foundingYear: "2023",
  /** Public profiles of team members, by the name on the About page; used as schema.org sameAs.
   *  Eduardo Toledo's are his etechoptimist brand, as listed on github.com/etechoptimist. */
  profiles: {
    "Eduardo Toledo": [
      "https://etechoptimist.github.io/",
      "https://www.linkedin.com/in/etechoptimist/",
      "https://github.com/etechoptimist",
      "https://medium.com/@etechoptimist",
      "https://huggingface.co/etechoptimist",
      "https://x.com/etechoptimist",
    ],
  } as Record<string, readonly string[]>,
} as const;

export const routes: Record<RouteKey, Record<Locale, string>> = {
  home: { es: "", en: "" },
  solutions: { es: "servicios", en: "services" },
  assessment: { es: "diagnostico-ia", en: "ai-assessment" },
  whatsapp: { es: "asistente-whatsapp", en: "whatsapp-assistant" },
  conversaiq: { es: "productos/conversaiq", en: "products/conversaiq" },
  cases: { es: "casos-de-uso", en: "use-cases" },
  "case-maver": { es: "casos-de-uso/maver", en: "use-cases/maver" },
  "case-passport": { es: "casos-de-uso/passport", en: "use-cases/passport" },
  "case-convatec": { es: "casos-de-uso/convatec", en: "use-cases/convatec" },
  about: { es: "nosotros", en: "about" },
  contact: { es: "contacto", en: "contact" },
  blog: { es: "blog", en: "blog" },
  governance: { es: "gobernanza-ia", en: "ai-governance" },
  architecture: { es: "arquitectura-empresarial", en: "enterprise-architecture" },
  data: { es: "gobernanza-datos", en: "data-governance" },
};

export function localePath(key: RouteKey, locale: Locale): string {
  const seg = routes[key][locale];
  return seg ? `/${locale}/${seg}/` : `/${locale}/`;
}

export function alternates(key: RouteKey): { locale: Locale; href: string }[] {
  return locales.map((locale) => ({ locale, href: `${site.url}${localePath(key, locale)}` }));
}
