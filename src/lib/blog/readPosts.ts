import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import type { PostMeta } from "./posts";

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
