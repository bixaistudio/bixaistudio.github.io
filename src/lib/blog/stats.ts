import type { Locale } from "../../i18n";

/** A sourced figure. Diagrams read numbers only from here; sourceId must exist in the post's front matter `sources`. */
export type Stat = { value: number; sourceId: string };

/**
 * Share of all web traffic that was automated (bots of every kind, good and bad) versus human.
 * Thales (Imperva) 2026 Bad Bot Report, https://www.imperva.com/bad-bot-report/ (checked 2026-12-12):
 * 2023 "49.6% of all traffic was automated"; 2024 "51%"; 2025 "Automated traffic totalled 53%", "47% of traffic was human".
 */
export const trafficShare: { year: number; automated: Stat; human: Stat }[] = [
  { year: 2023, automated: { value: 49.6, sourceId: "imperva-2026" }, human: { value: 50.4, sourceId: "imperva-2026" } },
  { year: 2024, automated: { value: 51, sourceId: "imperva-2026" }, human: { value: 49, sourceId: "imperva-2026" } },
  { year: 2025, automated: { value: 53, sourceId: "imperva-2026" }, human: { value: 47, sourceId: "imperva-2026" } },
];

/** A figure shown in a card: a ratio (2.6×) or a percentage. */
export type CardValue = Stat & { unit: "times" | "pct" };

/**
 * What being agent-ready is worth. Ora research, "AX is the New AEO", arXiv:2609.34951 (Sep 2026), checked 2026-12-23.
 * 1,056 businesses (528 agent-ready, 528 not), 37,927 journeys, four agent stacks. "Agent-ready" = accessibility score >= 0.65,
 * "not agent-ready" <= 0.50 on Ora's own ranker. Ora sells agent-readiness scans: a vendor's study.
 * - recommended (5.2): clear recommendation 20% vs 11%, "1.9×" pooled; 2.6× on claude-code and claude-agent-sdk (small bases).
 * - ownPages (5.3): answer built from the business's own pages 78%; "first-party content drops to 58%" when not agent-ready
 *   (the abstract says 56%; we use the results section).
 * - cost (5.4): "+64% per grounded answer averaged across the four stacks".
 * - noFacts (abstract): web-built answers 3.7× more likely to contain none of the facts asked.
 * - deadEnd (5.3): "In ∼99% of journeys that hit a dead end on a site, the agent answered anyway".
 * - blocked (5.4): "get blocked by the site 2.1× as often", "23% more turns". (Its third figure is left out: banned string.)
 */
export const agentReadiness: { key: "recommended" | "ownPages" | "cost" | "noFacts" | "deadEnd" | "blocked"; values: CardValue[] }[] = [
  { key: "recommended", values: [{ value: 1.9, unit: "times", sourceId: "ora-2026" }, { value: 2.6, unit: "times", sourceId: "ora-2026" }] },
  { key: "ownPages", values: [{ value: 78, unit: "pct", sourceId: "ora-2026" }, { value: 58, unit: "pct", sourceId: "ora-2026" }] },
  { key: "cost", values: [{ value: 64, unit: "pct", sourceId: "ora-2026" }] },
  { key: "noFacts", values: [{ value: 3.7, unit: "times", sourceId: "ora-2026" }] },
  { key: "deadEnd", values: [{ value: 99, unit: "pct", sourceId: "ora-2026" }] },
  { key: "blocked", values: [{ value: 2.1, unit: "times", sourceId: "ora-2026" }, { value: 23, unit: "pct", sourceId: "ora-2026" }] },
];

/** "2.6×" in English, "2,6×" in Spanish. */
export function times(value: number, locale: Locale): string {
  const n = String(value);
  return `${locale === "es" ? n.replace(".", ",") : n}×`;
}

/** Formats a card value in the reader's locale. */
export function fmt(v: CardValue, locale: Locale): string {
  return v.unit === "times" ? times(v.value, locale) : pct(v.value, locale);
}

/** "53%" in English, "53 %" in Spanish (decimal comma, space before the sign). */
export function pct(value: number, locale: Locale): string {
  const n = String(value);
  return locale === "es" ? `${n.replace(".", ",")}\u00a0%` : `${n}%`;
}
