import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";
import agentReady from "./src/integrations/agentReady.ts";

export default defineConfig({
  site: "https://bixaistudio.github.io",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "always" },
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en"],
    routing: { prefixDefaultLocale: true },
  },
  integrations: [mdx(), sitemap(), agentReady()],
});
