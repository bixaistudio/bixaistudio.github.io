import { localePath, site, t, type Locale } from "../i18n";
import { blogIndexPath, postPath, type PostMeta } from "./blog/posts";
import type { Subtopic, Topic } from "./blog/topics";

/** JSON-LD builders. Every fact comes from src/i18n, so structured data and visible text agree. */
const CTX = "https://schema.org";
const abs = (url: string) => (url.startsWith("http") ? url : `${site.url}${url}`);

const orgRef = () => ({ "@type": "Organization", name: "BixAI Studio", url: site.url });

export function organization(locale: Locale): object {
  const dict = t(locale);
  return {
    "@context": CTX,
    "@type": "Organization",
    name: "BixAI Studio",
    url: site.url,
    logo: `${site.url}/img/logo.png`,
    description: dict.meta.home.description,
    email: site.email,
    foundingDate: site.foundingYear,
    address: { "@type": "PostalAddress", addressLocality: site.location.city, addressCountry: site.location.countryCode },
    sameAs: [site.linkedin, site.github],
    areaServed: [
      { "@type": "Country", name: "Colombia" },
      { "@type": "Place", name: locale === "es" ? "Latinoamérica" : "Latin America" },
    ],
    knowsAbout: dict.solutions.pillars.map((p) => p.title),
    // Only people with public profiles, so the organisation links to them without listing everyone.
    member: dict.about.team.filter((m) => site.profiles[m.name]).map((m) => person(m.name, locale)),
  };
}

export function website(locale: Locale): object {
  return {
    "@context": CTX,
    "@type": "WebSite",
    name: "BixAI Studio",
    url: `${site.url}/${locale}/`,
    inLanguage: locale,
    publisher: orgRef(),
  };
}

/** A team member as a Person; only facts shown on the About page. Throws for unknown names. */
export function person(name: string, locale: Locale): object {
  const member = t(locale).about.team.find((m) => m.name === name);
  if (!member) throw new Error(`person(): "${name}" is not on the About page team list`);
  const sameAs = site.profiles[member.name];
  return {
    "@type": "Person",
    name: member.name,
    jobTitle: member.role,
    url: `${site.url}${localePath("about", locale)}`,
    worksFor: orgRef(),
    ...(sameAs ? { sameAs: [...sameAs] } : {}),
  };
}

export function faqPage(items: readonly { q: string; a: string }[]): object {
  return {
    "@context": CTX,
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
}

export function breadcrumbs(trail: readonly { name: string; url: string }[]): object {
  return {
    "@context": CTX,
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.url) })),
  };
}

export function collectionPage(locale: Locale, name: string, url: string, items: readonly { name: string; url: string }[]): object {
  return {
    "@context": CTX,
    "@type": "CollectionPage",
    name,
    url: abs(url),
    inLanguage: locale,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: abs(it.url) })),
    },
  };
}

const day = (d: Date) => d.toISOString().slice(0, 10);

export function blogPosting(p: PostMeta): object {
  const url = `${site.url}${postPath(p)}`;
  const dict = t(p.locale).blog;
  const topics = p.topics.map((k) => dict.topics[k as Topic].name);
  return {
    "@context": CTX,
    "@type": "BlogPosting",
    headline: p.title,
    description: p.description,
    inLanguage: p.locale,
    datePublished: day(p.pubDate),
    dateModified: day(p.updatedDate),
    url,
    mainEntityOfPage: url,
    image: `${site.url}/img/og-default.png`,
    author: person(p.author, p.locale),
    articleSection: topics,
    about: [...topics, ...(p.subtopics ?? []).map((k) => dict.subtopics[k as Subtopic])].map((name) => ({ "@type": "Thing", name })),
    publisher: { ...orgRef(), logo: { "@type": "ImageObject", url: `${site.url}/img/logo.png` } },
    citation: p.sources.map((s) => ({
      "@type": "CreativeWork",
      name: s.title,
      url: s.url,
      publisher: { "@type": "Organization", name: s.publisher },
      ...(s.year ? { datePublished: String(s.year) } : {}),
    })),
  };
}

export function blog(posts: readonly PostMeta[], locale: Locale): object {
  const dict = t(locale);
  return {
    "@context": CTX,
    "@type": "Blog",
    name: `${dict.blog.title} | BixAI Studio`,
    description: dict.meta.blog.description,
    url: `${site.url}${blogIndexPath(locale)}`,
    inLanguage: locale,
    publisher: orgRef(),
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${site.url}${postPath(p)}`,
      datePublished: day(p.pubDate),
      dateModified: day(p.updatedDate),
    })),
  };
}
