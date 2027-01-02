import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";
import agentReady from "./src/integrations/agentReady.ts";
import { readBlogDates } from "./src/lib/blog/readPosts.ts";
import { satteri } from "@astrojs/markdown-satteri";
import { katexWoff2Only, mathPlugin } from "./src/lib/blog/math.ts";

// lastmod only where a real change date exists (blog posts and indexes); no build-date stamps.
const blogDates = readBlogDates("./src/content/blog");

export default defineConfig({
  site: "https://bixaistudio.com",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "always" },
  // The launch article first went live under "Answer Engine" slugs; keep those links working.
  redirects: {
    "/en/blog/answer-engine-optimization/": "/en/blog/agentic-engine-optimization/",
    "/es/blog/optimizacion-motores-de-respuesta/": "/es/blog/optimizacion-para-motores-agenticos/",
  },
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en"],
    routing: { prefixDefaultLocale: true },
  },
  markdown: { processor: satteri({ features: { math: true }, hastPlugins: [mathPlugin] }) },
  vite: { plugins: [katexWoff2Only] },
  integrations: [
    mdx(),
    sitemap({
      serialize(item) {
        const day = blogDates.get(new URL(item.url).pathname);
        return day ? { ...item, lastmod: day } : item;
      },
    }),
    agentReady(),
  ],
});
