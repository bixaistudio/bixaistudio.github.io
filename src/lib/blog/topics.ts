import type { Locale } from "../../i18n";

/** The owner's six consulting themes (2026-12-20), used as blog topics. A topic page exists only once it has a post. */
export const TOPICS = ["strategy", "governance", "maturity", "fraud-aml", "open-finance", "cliodynamics"] as const;
export type Topic = (typeof TOPICS)[number];

/** Narrower labels shown beside the topic. They have no page of their own (one post so far). */
export const SUBTOPICS = ["dynamical-systems"] as const;
export type Subtopic = (typeof SUBTOPICS)[number];

const SEGMENT: Record<Locale, string> = { es: "tema", en: "topic" };
const SLUGS: Record<Topic, Record<Locale, string>> = {
  strategy: { es: "estrategia-ia", en: "ai-strategy" },
  governance: { es: "gobernanza-ia", en: "ai-governance" },
  maturity: { es: "madurez-ia", en: "ai-maturity" },
  "fraud-aml": { es: "fraude-aml", en: "fraud-aml" },
  "open-finance": { es: "open-finance", en: "open-finance" },
  cliodynamics: { es: "cliodinamica", en: "cliodynamics" },
};

export const topicSegment = (locale: Locale) => SEGMENT[locale];
export const topicSlug = (topic: Topic, locale: Locale) => SLUGS[topic][locale];
export const topicPath = (topic: Topic, locale: Locale) => `/${locale}/blog/${SEGMENT[locale]}/${SLUGS[topic][locale]}/`;

/** Topics with at least one post in this language, in TOPICS order. */
export function topicsWithPosts(posts: readonly { locale: string; topics: readonly string[] }[], locale: Locale): Topic[] {
  const used = new Set(posts.filter((p) => p.locale === locale).flatMap((p) => p.topics));
  return TOPICS.filter((t) => used.has(t));
}
