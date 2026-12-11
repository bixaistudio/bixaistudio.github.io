import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// Agent-readiness checks against the built site. Run via `npm run test:dist` (builds first).
const DIST = join(process.cwd(), "dist");
const SITE = "https://bixaistudio.github.io";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const rel = (p: string) => p.slice(DIST.length).replace(/\\/g, "/");
const read = (p: string) => readFileSync(p, "utf8");
const isStub = (html: string) => /http-equiv="refresh"/i.test(html);

const allFiles = existsSync(DIST) ? walk(DIST) : [];
/** Every real HTML page (root chooser included), no redirect stubs. */
export const htmlPages = allFiles.filter((p) => p.endsWith(".html") && !isStub(read(p))).sort();
/** ES/EN content pages: no root chooser, no stubs. */
export const contentPages = htmlPages.filter((p) => /^\/(es|en)\//.test(rel(p)) && p.endsWith("index.html"));
const pathOf = (p: string) => rel(p).replace(/index\.html$/, "");

describe("agent: robots.txt", () => {
  const robots = existsSync(join(DIST, "robots.txt")) ? read(join(DIST, "robots.txt")).replace(/\r\n/g, "\n") : "";
  const lines = robots.split("\n");

  it("has content signals inside the User-agent * group", () => {
    const ua = lines.findIndex((l) => /^User-agent:\s*\*$/i.test(l));
    expect(ua).toBeGreaterThan(-1);
    const group: string[] = [];
    for (let i = ua + 1; i < lines.length && lines[i].trim() !== "" && !/^User-agent:/i.test(lines[i]); i++) group.push(lines[i]);
    expect(group).toContain("Content-Signal: search=yes, ai-input=yes, ai-train=yes");
    expect(group).toContain("Allow: /");
    expect(lines.slice(0, ua).some((l) => l.startsWith("#"))).toBe(true);
  });

  it("keeps the sitemap and adds the agentmap", () => {
    expect(lines).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
    expect(lines).toContain(`Agentmap: ${SITE}/.well-known/ard.json`);
  });
});
