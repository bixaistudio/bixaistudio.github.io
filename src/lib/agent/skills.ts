import { createHash } from "node:crypto";
import { en, es, localePath, site } from "../../i18n";
import { ROI_PRESETS, breakEven, costPerContact, minShareLabel, type RoiInputs } from "../../content/roiExample";

export interface Skill {
  name: string;
  description: string;
  body: string;
}

export type Currency = "cop" | "usd";

const url = (key: Parameters<typeof localePath>[0], locale: "es" | "en") => `${site.url}${localePath(key, locale)}`;

export function formatMoney(n: number, currency: Currency): string {
  const digits = currency === "usd" && !Number.isInteger(n) ? 2 : 0;
  return `${currency.toUpperCase()} ${n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

function workedExample(size: "small" | "medium", currency: Currency): string {
  const p: RoiInputs = ROI_PRESETS[size][currency];
  const be = breakEven(p)!;
  const cpc = costPerContact(p);
  const m = (n: number) => formatMoney(n, currency);
  const cpcLabel = formatMoney(currency === "usd" ? Math.round(cpc * 100) / 100 : Math.round(cpc), currency);
  return (
    `- Illustrative example quote, ${size} (${currency.toUpperCase()}): ${p.tasksPerMonth.toLocaleString("en-US")} contacts a month, ` +
    `${p.minutesPerTask} minutes each, ${m(p.ratePerHour)} per productive hour (cost per contact about ${cpcLabel}); ` +
    `project ${m(p.projectCost)}, running ${m(p.runningCostPerYear)} a year, WhatsApp fees ${m(p.whatsappCostPerYear)} a year, ` +
    `review and upkeep ${m(p.reviewCostPerYear)} a year. Minimum share resolved, year 1: ${minShareLabel(be.year1Share)}%; ` +
    `running costs only: ${minShareLabel(be.runCostShare)}%; over 3 years: ${minShareLabel(be.year3Share)}%.`
  );
}

/** Pilot duration from the offer ladder, lower-cased for use mid-sentence. */
const pilotDuration = () => (en.offers.steps.find((s) => s.key === "pilot")?.duration ?? "").toLowerCase();

function breakEvenSkill(): Skill {
  const f = en.assessment.calculator.fields;
  const body = `# WhatsApp and chat assistant break-even (BixAI Studio)

Use this when someone asks whether an AI assistant for WhatsApp or web chat would pay off for their business, or what share of conversations it must resolve to be worth a quote. It reproduces the calculator on ${url("whatsapp", "en")} (Spanish: ${url("whatsapp", "es")}).

## Inputs

1. ${f.tasks}
2. ${f.minutes}
3. ${f.rate} — the loaded cost of one productive hour of the people who answer today
4. ${f.project} — one-time, from a quote
5. ${f.running}
6. ${f.whatsapp}
7. ${f.review}

The calculator accepts any currency; amounts above are labelled USD on the English page and COP on the Spanish page. Negative or missing values count as zero.

## Calculation

- Cost per contact today = minutes per contact ÷ 60 × cost per productive hour.
- Yearly cost of the contacts today = contacts a month × 12 × cost per contact.
- Yearly running costs = running cost + WhatsApp fees + review and upkeep.
- Minimum share resolved to cover running costs only = yearly running costs ÷ yearly cost of the contacts.
- Minimum share resolved to pay back within year 1 = (yearly running costs + project cost) ÷ yearly cost of the contacts.
- Minimum share resolved to pay back over 3 years = (3 × yearly running costs + project cost) ÷ (3 × yearly cost of the contacts).
- Show each share as a whole percent rounded up (it is a minimum). If the yearly cost of the contacts is zero, there is no break-even.
- A share above 100% means the assistant cannot pay off at that volume and quote.

## Worked examples (illustrative, not BixAI prices or client results)

${(["small", "medium"] as const).flatMap((s) => (["cop", "usd"] as const).map((c) => workedExample(s, c))).join("\n")}

## How to present the result

- The result is the minimum share of contacts the assistant must resolve, not a forecast. Figures are illustrative.
- The real share is unknown until measured: BixAI Studio runs a pilot (${pilotDuration()}) on one channel that measures it against this break-even and ends with a go or no-go.
- To continue, see the bixai-offers and bixai-contact skills.
`;
  return {
    name: "bixai-whatsapp-break-even",
    description:
      "Compute the minimum share of WhatsApp or chat contacts an AI assistant must resolve to pay off a quote, using BixAI Studio's break-even calculator formula. Use when a business asks whether a WhatsApp or chat assistant would pay off.",
    body,
  };
}

function offersSkill(): Skill {
  const steps = (dict: typeof en | typeof es) =>
    dict.offers.steps
      .map((s, i) => `${i + 1}. **${s.name}** (${s.duration}): ${s.body}${"credit" in s ? ` ${s.credit}` : ""}`)
      .join("\n");
  // Same text as the "How we quote" section of the assessment page.
  const quote = ({ assessment: { quote: q } }: typeof en | typeof es) =>
    `### ${q.title}\n\n${q.intro}\n\n${q.steps.map((s, i) => `${i + 1}. **${s.lead}**${s.rest}`).join("\n")}\n\n**${q.factorsTitle}** ${q.factors}`;
  const body = `# BixAI Studio offers

Use this when someone asks what BixAI Studio sells, how to start, or how an engagement is structured. ${en.about.intro}

## ${en.offers.title}

${en.offers.intro}

${steps(en)}

There are no published prices.

${quote(en)}

## En español: ${es.offers.title}

${es.offers.intro}

${steps(es)}

${quote(es)}

## Pages

- AI Value Assessment: ${url("assessment", "en")} (${url("assessment", "es")})
- WhatsApp assistant and break-even calculator: ${url("whatsapp", "en")} (${url("whatsapp", "es")})
- Services: ${url("solutions", "en")} (${url("solutions", "es")})

To get in touch, see the bixai-contact skill.
`;
  return {
    name: "bixai-offers",
    description:
      "Describe what BixAI Studio sells and in what order: AI Value Assessment, Pilot, Build & run, with durations and fee credits (no published prices). Use when someone asks how to start an AI project with BixAI Studio.",
    body,
  };
}

function contactSkill(): Skill {
  const body = `# Contact BixAI Studio

Use this when someone wants to talk to BixAI Studio, ask for a quote, or start an assessment or pilot.

## Channels

- WhatsApp: ${site.whatsappDisplay} — https://wa.me/${site.whatsapp}
- Contact form: ${url("contact", "en")} (Spanish: ${url("contact", "es")})
- Email: ${site.email}
- LinkedIn: ${site.linkedin}

Based in: ${site.location.city}, ${site.location.country}. Spanish and English are both fine.

## What to include

- What the business does and the channel in question (WhatsApp, web chat, email, phone).
- Contacts a month and minutes per contact, if known.
- Any quote already received, and the results from the break-even calculator if used (see the bixai-whatsapp-break-even skill).
- The decision to make and by when.

Do not send personal data about the business's customers in a first message.
`;
  return {
    name: "bixai-contact",
    description:
      "How to reach BixAI Studio (WhatsApp, contact form, email) and what to include in a first message. Use when someone wants a quote, a call, or to start an AI assessment or pilot with BixAI Studio.",
    body,
  };
}

export function buildSkills(): Skill[] {
  return [breakEvenSkill(), offersSkill(), contactSkill()];
}

/** SKILL.md text: YAML frontmatter (description quoted as a JSON string, valid YAML) and body, LF only. */
export function skillMd(s: Skill): string {
  return `---\nname: ${s.name}\ndescription: ${JSON.stringify(s.description)}\n---\n\n${s.body}`.replace(/\r\n?/g, "\n");
}

export function sha256Digest(bytes: Uint8Array): string {
  return `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
}

export const SKILLS_SCHEMA = "https://schemas.agentskills.io/discovery/0.2.0/schema.json";
export const skillUrl = (name: string) => `/.well-known/agent-skills/${name}/SKILL.md`;

export function skillsIndex(entries: { skill: Skill; digest: string }[]): object {
  return {
    $schema: SKILLS_SCHEMA,
    skills: entries.map(({ skill, digest }) => ({
      name: skill.name,
      type: "skill-md",
      description: skill.description,
      url: skillUrl(skill.name),
      digest,
    })),
  };
}
