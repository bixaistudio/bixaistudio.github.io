import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";
import agentReady from "./src/integrations/agentReady.ts";
import { readBlogDates } from "./src/lib/blog/readPosts.ts";

// lastmod only where a real change date exists (blog posts and indexes); no build-date stamps.
const blogDates = readBlogDates("./src/content/blog");

export default defineConfig({
  site: "https://bixaistudio.github.io",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "always" },
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en"],
    routing: { prefixDefaultLocale: true },
  },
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
