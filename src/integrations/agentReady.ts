import type { AstroIntegration } from "astro";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { localePath, site, t, type Locale } from "../i18n";
import { buildArd, buildLlmsTxt } from "../lib/agent/catalog";
import { readPostsMeta } from "../lib/blog/readPosts";
import type { PostMeta } from "../lib/blog/posts";
import { isRedirectStub, pageToMarkdown } from "../lib/agent/markdown";
import { buildSkills, sha256Digest, skillMd, skillsIndex, skillUrl, type Skill } from "../lib/agent/skills";

const SKILL_BREAK_EVEN_URL = "/.well-known/agent-skills/bixai-whatsapp-break-even/SKILL.md";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Writes text as UTF-8 with LF line endings. */
export function writeText(path: string, text: string): void {
  writeFileSync(path, text.replace(/\r\n?/g, "\n"), "utf8");
}

/** The calculator's results exist only after JavaScript runs; describe its inputs instead. */
function calculatorSection(locale: Locale): string {
  const c = t(locale).assessment.calculator;
  const heading = locale === "es" ? "## Calculadora de punto de equilibrio" : "## Break-even calculator";
  const intro =
    locale === "es"
      ? "La calculadora de esta página usa estos datos. Las cifras son ilustrativas. Para el cálculo completo, con fórmula y ejemplos, ver:"
      : "The calculator on this page takes these inputs. Figures are illustrative. For the full calculation, with formula and worked examples, see:";
  const fields = Object.entries(c.fields)
    .map(([k, label]) => {
      const hint = (c.fieldHints as Record<string, string>)[k];
      return hint ? `- ${label}: ${hint}` : `- ${label}`;
    })
    .join("\n");
  return `\n${heading}\n\n${intro} ${site.url}${SKILL_BREAK_EVEN_URL}\n\n${fields}\n`;
}

export function writeMarkdownCopies(distDir: string): number {
  let n = 0;
  for (const locale of ["es", "en"] as const) {
    const root = join(distDir, locale);
    if (!existsSync(root)) continue;
    const whatsapp = localePath("whatsapp", locale);
    for (const file of walk(root).filter((f) => f.endsWith(`${sep}index.html`))) {
      const html = readFileSync(file, "utf8");
      if (isRedirectStub(html)) continue;
      const path = file.slice(distDir.length).replace(/\\/g, "/").replace(/index\.html$/, "");
      let md = pageToMarkdown(html, `${site.url}${path}`);
      if (path === whatsapp) md += calculatorSection(locale);
      writeText(file.replace(/index\.html$/, "index.md"), md);
      n++;
    }
  }
  // The front door (/) is what an agent gets from the bare domain, so it has a copy too.
  const door = join(distDir, "index.html");
  if (existsSync(door)) {
    writeText(join(distDir, "index.md"), pageToMarkdown(readFileSync(door, "utf8"), `${site.url}/`, "es, en"));
    n++;
  }
  return n;
}

/** Writes each SKILL.md, then the index with digests of the bytes actually written. */
export function writeSkills(distDir: string): Skill[] {
  const skills = buildSkills();
  const entries = skills.map((skill) => {
    const file = join(distDir, skillUrl(skill.name));
    mkdirSync(join(file, ".."), { recursive: true });
    writeText(file, skillMd(skill));
    return { skill, digest: sha256Digest(readFileSync(file)) };
  });
  writeText(join(distDir, ".well-known/agent-skills/index.json"), `${JSON.stringify(skillsIndex(entries), null, 2)}\n`);
  return skills;
}

/** llms.txt plus the ARD manifest under its current and predecessor names. */
export function writeLlmsAndArd(distDir: string, skills: Skill[], posts: readonly PostMeta[] = []): void {
  writeText(join(distDir, "llms.txt"), buildLlmsTxt(posts));
  const ard = `${JSON.stringify(buildArd(skills), null, 2)}\n`;
  writeText(join(distDir, ".well-known/ard.json"), ard);
  writeText(join(distDir, ".well-known/ai-catalog.json"), ard);
}

export default function agentReady(): AstroIntegration {
  let blogDir = "";
  return {
    name: "agent-ready",
    hooks: {
      "astro:config:done": ({ config }) => {
        blogDir = join(fileURLToPath(config.root), "src", "content", "blog");
      },
      "astro:build:done": ({ dir, logger }) => {
        const distDir = fileURLToPath(dir).replace(/[\\/]$/, "");
        const copies = writeMarkdownCopies(distDir);
        const skills = writeSkills(distDir);
        writeLlmsAndArd(distDir, skills, existsSync(blogDir) ? readPostsMeta(blogDir) : []);
        logger.info(`markdown copies: ${copies}, skills: ${skills.length}`);
      },
    },
  };
}
