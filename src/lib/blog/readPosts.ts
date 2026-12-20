import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import type { PostMeta } from "./posts";
import { topicPath, type Topic } from "./topics";

/**
 * Post front matter read straight from the .mdx files, for build-time code that cannot call
 * getCollection (astro.config sitemap serialize, the agentReady integration) and for node tests.
 * The content collection schema (src/content.config.ts) validates the same fields at build.
 */
export function readPostsMeta(dir: string): (PostMeta & { body: string })[] {
  const files = (function walk(d: string): string[] {
    return readdirSync(d).flatMap((n) => {
      const p = join(d, n);
      return statSync(p).isDirectory() ? walk(p) : p.endsWith(".mdx") ? [p] : [];
    });
  })(dir);
  return files.map((f) => {
    const text = readFileSync(f, "utf8").replace(/\r\n/g, "\n");
    const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) throw new Error(`readPostsMeta: no front matter in ${f}`);
    const d = parse(m[1]);
    return {
      ...d,
      pubDate: new Date(d.pubDate),
      updatedDate: new Date(d.updatedDate),
      sources: d.sources ?? [],
      body: m[2],
    } as PostMeta & { body: string };
  });
}

/**
 * URL path -> last update day (YYYY-MM-DD) for the sitemap's lastmod: each post, and each blog index
 * and topic page dated by its newest post. Pages without a known change date are deliberately absent (no build dates).
 */
export function readBlogDates(dir: string): Map<string, string> {
  const day = (d: Date) => d.toISOString().slice(0, 10);
  const out = new Map<string, string>();
  for (const p of readPostsMeta(dir)) {
    out.set(`/${p.locale}/blog/${p.slug}/`, day(p.updatedDate));
    for (const idx of [`/${p.locale}/blog/`, ...(p.topics ?? []).map((t) => topicPath(t as Topic, p.locale))]) {
      const prev = out.get(idx);
      if (!prev || day(p.updatedDate) > prev) out.set(idx, day(p.updatedDate));
    }
  }
  return out;
}
