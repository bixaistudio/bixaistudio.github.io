import { describe, expect, it } from "vitest";
import { en, es, site } from "../../src/i18n";
import { ROI_PRESETS, breakEven, minShareLabel } from "../../src/content/roiExample";
import { buildSkills, formatMoney, sha256Digest, skillMd, skillsIndex } from "../../src/lib/agent/skills";

const skills = buildSkills();
const byName = (n: string) => skills.find((s) => s.name === n)!;
const FORBIDDEN = ["10–12", "10-12", "15%", "30%", "80%", "$0.09", "0.09"];

describe("buildSkills", () => {
  it("returns the three skills with valid names and descriptions", () => {
    expect(skills.map((s) => s.name)).toEqual(["bixai-whatsapp-break-even", "bixai-offers", "bixai-contact"]);
    for (const s of skills) {
      expect(s.name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(s.name.length).toBeLessThanOrEqual(64);
      expect(s.description.length).toBeGreaterThan(0);
      expect(s.description.length).toBeLessThanOrEqual(1024);
      expect(s.description).not.toContain("\n");
    }
  });

  it("break-even worked examples equal the calculator, framed as illustrative", () => {
    const body = byName("bixai-whatsapp-break-even").body;
    const lines = body.split("\n");
    for (const size of ["small", "medium"] as const) {
      for (const cur of ["cop", "usd"] as const) {
        const preset = ROI_PRESETS[size][cur];
        const be = breakEven(preset)!;
        const line = lines.find((l) => l.includes(formatMoney(preset.projectCost, cur)) && l.toLowerCase().includes(size));
        expect(line, `${size} ${cur}`).toBeDefined();
        expect(line!).toMatch(/illustrative/i);
        expect(line!).toContain(`year 1: ${minShareLabel(be.year1Share)}%`);
        expect(line!).toContain(`running costs only: ${minShareLabel(be.runCostShare)}%`);
        expect(line!).toContain(`over 3 years: ${minShareLabel(be.year3Share)}%`);
      }
    }
  });

  it("break-even skill states the formula and the pilot", () => {
    const body = byName("bixai-whatsapp-break-even").body;
    expect(body).toContain("minutes per contact ÷ 60 × cost per productive hour");
    expect(body).toMatch(/pilot/i);
    expect(body).toContain(`${site.url}/en/whatsapp-assistant/`);
    expect(body).toContain(`${site.url}/es/asistente-whatsapp/`);
  });

  it("offers skill has the three steps, durations and credits, no prices", () => {
    const body = byName("bixai-offers").body;
    for (const s of en.offers.steps) {
      expect(body).toContain(s.name);
      expect(body).toContain(s.duration);
      if ("credit" in s) expect(body).toContain(s.credit);
    }
    expect(body).toContain("no published prices");
  });

  it("contact skill has WhatsApp, both contact pages and the public email", () => {
    const body = byName("bixai-contact").body;
    expect(body).toContain("+57 316 6182161");
    expect(body).toContain("https://wa.me/573166182161");
    expect(body).toContain(`${site.url}/es/contacto/`);
    expect(body).toContain(`${site.url}/en/contact/`);
    expect(body).toContain(site.email);
  });

  it("no banned figures in any skill", () => {
    for (const s of skills) for (const f of FORBIDDEN) expect(skillMd(s), `${s.name} ${f}`).not.toContain(f);
  });
});

describe("skillMd", () => {
  it("starts with matching frontmatter and uses LF", () => {
    for (const s of skills) {
      const md = skillMd(s);
      expect(md.startsWith(`---\nname: ${s.name}\ndescription: ${JSON.stringify(s.description)}\n---\n`)).toBe(true);
      expect(md).not.toContain("\r");
    }
  });
});

describe("sha256Digest", () => {
  it("matches the known vector", () => {
    expect(sha256Digest(new TextEncoder().encode("abc"))).toBe("sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});

describe("skillsIndex", () => {
  it("has the v0.2.0 shape", () => {
    const idx = skillsIndex(skills.map((skill) => ({ skill, digest: "sha256:" + "0".repeat(64) }))) as any;
    expect(idx.$schema).toBe("https://schemas.agentskills.io/discovery/0.2.0/schema.json");
    expect(idx.skills).toHaveLength(3);
    for (const [i, e] of idx.skills.entries()) {
      expect(e).toEqual({
        name: skills[i].name,
        type: "skill-md",
        description: skills[i].description,
        url: `/.well-known/agent-skills/${skills[i].name}/SKILL.md`,
        digest: "sha256:" + "0".repeat(64),
      });
    }
  });
});

describe("review fix: claims come from the site's own text", () => {
  const pilot = en.offers.steps.find((s) => s.key === "pilot")!;

  it("offers skill describes the company with the about page's words, not unsupported claims", () => {
    const body = byName("bixai-offers").body;
    expect(body).not.toMatch(/small and mid-sized|based in Colombia/i);
    expect(body).toContain(en.about.intro);
  });

  it("break-even skill takes the pilot duration from the offer ladder", () => {
    const body = byName("bixai-whatsapp-break-even").body;
    expect(body).toContain(`pilot (${pilot.duration.toLowerCase()})`);
    expect(body).not.toContain("4 to 6 week pilot");
  });
});

describe("offers skill: how we quote", () => {
  it("gives the same quoting steps as the assessment page, in both languages", () => {
    const body = byName("bixai-offers").body;
    for (const q of [en.assessment.quote, es.assessment.quote]) {
      expect(body).toContain(q.intro);
      q.steps.forEach((s, i) => expect(body).toContain(`${i + 1}. **${s.lead}**${s.rest}`));
      expect(body).toContain(`**${q.factorsTitle}** ${q.factors}`);
    }
    expect(body).not.toContain("after a first call");
  });
});

describe("contact skill location", () => {
  it("says where BixAI Studio is based", () => {
    expect(byName("bixai-contact").body).toContain("Based in: Bogotá, Colombia");
  });
});
