import { getCollection, type CollectionEntry } from "astro:content";
import type { PostMeta } from "./posts";

export type BlogEntry = CollectionEntry<"blog">;

/** All posts as PostMeta (+ the entry for rendering). Checks that each file sits in its locale folder. */
export async function loadPosts(): Promise<(PostMeta & { entry: BlogEntry })[]> {
  const entries = await getCollection("blog");
  return entries.map((entry) => {
    if (!entry.id.startsWith(`${entry.data.locale}/`)) throw new Error(`blog: ${entry.id} is not in its locale folder (${entry.data.locale})`);
    return { ...entry.data, entry };
  });
}
