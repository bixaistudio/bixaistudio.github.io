import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { locales, site, t, type Locale } from "../../../i18n";
import { loadPosts } from "../../../lib/blog/collection";
import { postPath, sortedPosts } from "../../../lib/blog/posts";

export function getStaticPaths() {
  return locales.map((locale) => ({ params: { locale } }));
}

export async function GET(context: APIContext) {
  const locale = context.params.locale as Locale;
  const dict = t(locale);
  const posts = sortedPosts(await loadPosts(), locale);
  return rss({
    title: `${dict.blog.title} | BixAI Studio`,
    description: dict.meta.blog.description,
    site: site.url,
    items: posts.map((p) => ({ title: p.title, description: p.description, link: postPath(p), pubDate: p.pubDate })),
    customData: `<language>${locale}</language>`,
  });
}
