import { localePath, site, t, type Locale } from "../../i18n";
import type { OffersData } from "../../scripts/webmcp";

/** What the browser tools answer with, embedded as JSON in every page. All of it comes from the site's own texts. */
export function toolData(locale: Locale): OffersData {
  const { offers: o, assessment, contact } = t(locale);
  const q = assessment.quote;
  return {
    title: o.title,
    intro: o.intro,
    steps: o.steps.map((s) => ({ key: s.key, name: s.name, duration: s.duration, body: s.body, ...("credit" in s ? { credit: s.credit } : {}) })),
    quoting: { title: q.title, intro: q.intro, steps: q.steps.map((s) => s.lead + s.rest), factors: `${q.factorsTitle} ${q.factors}` },
    contact: {
      message: contact.intro,
      email: site.email,
      whatsapp: site.whatsappDisplay,
      whatsappUrl: `https://wa.me/${site.whatsapp}`,
      contactPage: `${site.url}${localePath("contact", locale)}`,
      location: `${site.location.city}, ${site.location.country}`,
    },
  };
}
