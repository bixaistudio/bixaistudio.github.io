import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { locales, localePath, routes, site, t, type RouteKey } from "../../src/i18n";
import { buildSkills } from "../../src/lib/agent/skills";
import { buildArd, buildLlmsTxt } from "../../src/lib/agent/catalog";
import { readPostsMeta } from "../../src/lib/blog/readPosts";

const schema = JSON.parse(readFileSync(join(process.cwd(), "tests/fixtures/ard-entry.schema.json"), "utf8"));
const ID_PATTERN = new RegExp(schema.$defs.EntryFields.properties.identifier.pattern);
const REQUIRED: string[] = schema.$defs.ArdEntry.required;

/** Checks an entry against the ArdEntry rules we rely on (no JSON Schema validator dependency). */
function ardEntryErrors(e: Record<string, unknown>): string[] {
  const errs: string[] = [];
  for (const k of REQUIRED) if (typeof e[k] !== "string" || !(e[k] as string).length) errs.push(`missing ${k}`);
  if (typeof e.identifier === "string" && !ID_PATTERN.test(e.identifier)) errs.push(`bad identifier ${e.identifier}`);
  if (("url" in e) === ("data" in e)) errs.push("needs exactly one of url/data");
  if ("url" in e) {
    try { new URL(e.url as string); } catch { errs.push("url not a URI"); }
  }
  for (const k of ["representativeQueries", "capabilities", "tags"]) {
    if (k in e && !(Array.isArray(e[k]) && (e[k] as unknown[]).every((x) => typeof x === "string"))) errs.push(`${k} not string[]`);
  }
  return errs;
}

describe("buildLlmsTxt", () => {
  const txt = buildLlmsTxt();
  const lines = txt.split("\n");
  const keys = Object.keys(routes) as RouteKey[];

  it("has the llms.txt header and summary", () => {
    expect(lines[0]).toBe("# BixAI Studio");
    expect(lines.some((l) => l.startsWith("> "))).toBe(true);
    expect(txt).not.toContain("\r");
  });

  it("lists every page in both languages, linking the markdown copy", () => {
    expect(txt).toContain("\n## English\n");
    expect(txt).toContain("\n## Español\n");
    const links = lines.filter((l) => /^- \[.+\]\(https:\/\/bixaistudio\.github\.io\/.+index\.md\): .+/.test(l));
    expect(links).toHaveLength(keys.length * locales.length);
    for (const locale of locales) for (const k of keys) expect(txt).toContain(`(${site.url}${localePath(k, locale)}index.md): ${t(locale).meta[k].description}`);
  });

  it("points agents to the skills and catalog", () => {
    expect(txt).toContain("## For agents");
    expect(txt).toContain(`${site.url}/.well-known/agent-skills/index.json`);
    expect(txt).toContain(`${site.url}/.well-known/ard.json`);
  });
});

describe("buildArd", () => {
  const ard = buildArd(buildSkills());

  it("lists the skills index, each skill and llms.txt", () => {
    const urls = ard.entries.map((e) => e.url);
    expect(urls).toContain(`${site.url}/.well-known/agent-skills/index.json`);
    for (const s of buildSkills()) expect(urls).toContain(`${site.url}/.well-known/agent-skills/${s.name}/SKILL.md`);
    expect(urls).toContain(`${site.url}/llms.txt`);
    expect(ard.entries).toHaveLength(5);
  });

  it("entries are valid ARD entries with 2-5 queries and unique identifiers", () => {
    for (const e of ard.entries) {
      expect(ardEntryErrors(e as unknown as Record<string, unknown>), e.identifier).toEqual([]);
      expect(e.identifier.startsWith("urn:air:bixaistudio.github.io:")).toBe(true);
      expect(e.representativeQueries.length).toBeGreaterThanOrEqual(2);
      expect(e.representativeQueries.length).toBeLessThanOrEqual(5);
    }
    expect(new Set(ard.entries.map((e) => e.identifier)).size).toBe(ard.entries.length);
  });

  it("the validator rejects a bad entry", () => {
    expect(ardEntryErrors({ identifier: "nope", displayName: "x", type: "text/plain" }).length).toBeGreaterThan(0);
  });
});

describe("review fix: llms.txt claims", () => {
  it("summary uses the site's own words, not unsupported claims", async () => {
    const { en } = await import("../../src/i18n");
    const txt = buildLlmsTxt();
    expect(txt).not.toMatch(/based in Colombia|small and mid-sized/i);
    expect(txt).toContain(en.about.intro);
  });
});

describe("buildLlmsTxt with blog posts", () => {
  const posts = readPostsMeta("src/content/blog");
  const txt = buildLlmsTxt(posts);
  it("has a Blog list under each language linking each post's markdown copy", () => {
    for (const [heading, locale] of [["## English", "en"], ["## Español", "es"]] as const) {
      const start = txt.indexOf(`\n${heading}\n`);
      const next = txt.indexOf("\n## ", start + 1);
      const part = txt.slice(start, next);
      expect(part).toContain("\n### Blog\n");
      for (const p of posts.filter((x) => x.locale === locale))
        expect(part).toContain(`- [${p.title}](https://bixaistudio.github.io/${locale}/blog/${p.slug}/index.md): ${p.description}`);
    }
  });
  it("without posts has no Blog list", () => {
    expect(buildLlmsTxt()).not.toContain("### Blog");
  });
});
