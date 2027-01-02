import { locales, site, type Locale } from "../../i18n";

export type Source = { id: string; publisher: string; title: string; year?: number; url: string; checked?: string };
export type PostMeta = {
  locale: Locale;
  slug: string;
  translationKey: string;
  title: string;
  description: string;
  summary: string;
  pubDate: Date;
  updatedDate: Date;
  author: string;
  topics: string[];
  subtopics?: string[];
  sources: Source[];
};

export const blogIndexPath = (locale: Locale) => `/${locale}/blog/`;
export const postPath = (p: Pick<PostMeta, "locale" | "slug">) => `/${p.locale}/blog/${p.slug}/`;

/** Posts in one language, newest first. */
export function sortedPosts(all: readonly PostMeta[], locale: Locale): PostMeta[] {
  return all.filter((p) => p.locale === locale).sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
}

/** translationKeys of our AEO articles; the Services page AEO entry links to these. Add a key when a new AEO post ships. */
export const AEO_POST_KEYS: readonly string[] = ["aeo-launch", "measure-aeo"];

/** Our AEO articles in one language, newest first. */
export function aeoPosts(all: readonly PostMeta[], locale: Locale): PostMeta[] {
  return sortedPosts(all, locale).filter((p) => AEO_POST_KEYS.includes(p.translationKey));
}

const versions = (p: PostMeta, all: readonly PostMeta[]) => all.filter((x) => x.translationKey === p.translationKey);

/** hreflang alternates: only the language versions that exist, in site locale order. */
export function alternatesFor(p: PostMeta, all: readonly PostMeta[]): { locale: Locale; href: string }[] {
  const v = versions(p, all);
  return locales.flatMap((l) => {
    const x = v.find((y) => y.locale === l);
    return x ? [{ locale: l, href: `${site.url}${postPath(x)}` }] : [];
  });
}

/** Language switcher target: the other-language version, else that language's blog index. */
export function switchTarget(p: PostMeta, all: readonly PostMeta[]): string {
  const other: Locale = p.locale === "es" ? "en" : "es";
  const x = versions(p, all).find((y) => y.locale === other);
  return x ? postPath(x) : blogIndexPath(other);
}

/** Reading time at 200 words a minute, rounded up, at least 1. */
export function readingMinutes(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/** Body text for word counts: drops MDX imports/exports, JSX tags and Markdown link targets. */
export function bodyText(mdx: string): string {
  return mdx
    .replace(/^(import|export)\s.*$/gm, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/[#*_>`[\]]/g, " ");
}

/** Dates are written as calendar days; format them in UTC so no time zone shifts the day. */
export function formatDate(d: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "es" ? "es-CO" : "en-US", { dateStyle: "long", timeZone: "UTC" }).format(d);
}
