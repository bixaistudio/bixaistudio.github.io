import { en, es, localePath, locales, routes, site, t, type Locale, type RouteKey } from "../../i18n";
import { skillUrl, type Skill } from "./skills";
import { postPath, sortedPosts, type PostMeta } from "../blog/posts";

const LANG_HEADING: Record<Locale, string> = { en: "English", es: "Español" };

/** Strips the " | BixAI Studio" suffix (or prefix) from a page title. */
const pageName = (title: string) => title.replace(/\s*\|\s*BixAI Studio\s*/g, " ").trim() || "BixAI Studio";

/** llms.txt (llmstxt.org): summary, then every page's Markdown copy in both languages. */
export function buildLlmsTxt(posts: readonly PostMeta[] = []): string {
  const keys = Object.keys(routes) as RouteKey[];
  const section = (locale: Locale) =>
    `## ${LANG_HEADING[locale]}\n\n` +
    keys
      .map((k) => {
        const m = t(locale).meta[k];
        return `- [${pageName(m.title)}](${site.url}${localePath(k, locale)}index.md): ${m.description}`;
      })
      .join("\n") +
    blogList(locale);
  const blogList = (locale: Locale) => {
    const list = sortedPosts(posts, locale);
    return list.length
      ? "\n\n### Blog\n\n" + list.map((p) => `- [${p.title}](${site.url}${postPath(p)}index.md): ${p.description}`).join("\n")
      : "";
  };
  return [
    "# BixAI Studio",
    "",
    `> ${en.meta.home.description} ${en.about.intro} Assess, pilot, then build and run; no published prices. Figures on the site are illustrative.`,
    "",
    `Spanish summary: ${es.meta.home.description}`,
    "",
    `Front page, in both languages: [BixAI Studio](${site.url}/index.md)`,
    "",
    ...locales.slice().reverse().map((l) => section(l) + "\n"),
    "## For agents",
    "",
    `- [Agent skills](${site.url}/.well-known/agent-skills/index.json): break-even calculation, offers and contact.`,
    `- [Resource catalog](${site.url}/.well-known/ard.json): agentic resource discovery manifest.`,
    "",
  ].join("\n");
}

export interface ArdEntry {
  identifier: string;
  displayName: string;
  type: string;
  url: string;
  description: string;
  representativeQueries: string[];
}

const QUERIES: Record<string, string[]> = {
  "bixai-whatsapp-break-even": [
    "Would a WhatsApp assistant pay off for my business?",
    "What share of chats must an AI assistant resolve to pay back a quote?",
    "¿Se paga un asistente de WhatsApp con mi volumen de mensajes?",
  ],
  "bixai-offers": [
    "How do I start an AI project with BixAI Studio?",
    "What does an AI pilot with BixAI Studio include?",
    "¿Qué ofrece BixAI Studio y en qué orden?",
  ],
  "bixai-contact": [
    "How do I contact BixAI Studio?",
    "BixAI Studio WhatsApp number",
    "¿Cómo pido una cotización a BixAI Studio?",
  ],
};

/** ARD manifest in the AI Catalog format (release candidate, specVersion "0.9"): the skills index, each skill, and llms.txt. */
export function buildArd(skills: Skill[]): { specVersion: string; entries: ArdEntry[] } {
  const urn = (name: string) => `urn:air:bixaistudio.com:${name}`;
  return {
    specVersion: "0.9",
    entries: [
      {
        identifier: urn("skills/index"),
        displayName: "BixAI Studio agent skills",
        type: "application/json",
        url: `${site.url}/.well-known/agent-skills/index.json`,
        description: "Agent Skills Discovery index (v0.2.0) for BixAI Studio: WhatsApp assistant break-even, offers and contact.",
        representativeQueries: ["Which skills does BixAI Studio publish for agents?", "BixAI Studio agent skills"],
      },
      ...skills.map((s) => ({
        identifier: urn(`skill/${s.name}`),
        displayName: s.name,
        type: "text/markdown",
        url: `${site.url}${skillUrl(s.name)}`,
        description: s.description,
        representativeQueries: QUERIES[s.name] ?? [s.description, s.name],
      })),
      {
        identifier: urn("docs/llms"),
        displayName: "BixAI Studio site summary for language models",
        type: "text/plain",
        url: `${site.url}/llms.txt`,
        description: "llms.txt: summary of BixAI Studio and links to a Markdown copy of every page, in Spanish and English.",
        representativeQueries: ["What does BixAI Studio do?", "¿Qué hace BixAI Studio?", "BixAI Studio services and case studies"],
      },
    ],
  };
}
