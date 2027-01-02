import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { SUBTOPICS, TOPICS } from "./lib/blog/topics";

const source = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  publisher: z.string(),
  title: z.string(),
  year: z.number().int().optional(),
  url: z.string().url(),
  // year and checked are left out when we link a source we could not open ourselves.
  checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const blog = defineCollection({
  // ids keep the locale folder ("en/agentic-engine-optimization"), so the same slug may exist in both languages.
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/blog", generateId: ({ entry }) => entry.replace(/\.mdx$/, "") }),
  schema: z
    .object({
      title: z.string().min(20).max(70),
      description: z.string().min(110).max(160),
      summary: z.string(),
      locale: z.enum(["es", "en"]),
      slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
      translationKey: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date(),
      author: z.string(),
      topics: z.array(z.enum(TOPICS)).min(1),
      subtopics: z.array(z.enum(SUBTOPICS)).default([]),
      sources: z.array(source).default([]),
    })
    .refine((d) => d.updatedDate >= d.pubDate, { message: "updatedDate must not be before pubDate" }),
});

export const collections = { blog };
