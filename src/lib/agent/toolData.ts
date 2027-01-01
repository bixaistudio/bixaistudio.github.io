import { localePath, site, t, type Locale } from "../../i18n";
import type { OffersData } from "../../scripts/webmcp";

/** Said by the contact tool: the page's own intro promises a call, which an agent could report as already arranged. */
const CONTACT_MESSAGE: Record<Locale, string> = {
  es: "No se ha enviado nada. Para agendar una llamada, escribe por WhatsApp o correo, o usa la página de contacto.",
  en: "Nothing has been sent. To arrange a call, write by WhatsApp or email, or use the contact page.",
};

/** What the browser tools answer with, embedded as JSON in every page. Apart from that message, all of it comes from the site's own texts. */
export function toolData(locale: Locale): OffersData {
  const { offers: o, assessment, solutions } = t(locale);
  const q = assessment.quote;
  return {
    services: solutions.pillars.map((p) => p.title),
    servicesPage: `${site.url}${localePath("solutions", locale)}`,
    title: o.title,
    intro: o.intro,
    steps: o.steps.map((s) => ({ key: s.key, name: s.name, duration: s.duration, body: s.body, ...("credit" in s ? { credit: s.credit } : {}) })),
    quoting: { title: q.title, intro: q.intro, steps: q.steps.map((s) => s.lead + s.rest), factors: `${q.factorsTitle} ${q.factors}` },
    contact: {
      message: CONTACT_MESSAGE[locale],
      email: site.email,
      whatsapp: site.whatsappDisplay,
      whatsappUrl: `https://wa.me/${site.whatsapp}`,
      contactPage: `${site.url}${localePath("contact", locale)}`,
      location: `${site.location.city}, ${site.location.country}`,
    },
  };
}
