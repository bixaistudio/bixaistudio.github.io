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

/** "53%" in English, "53 %" in Spanish (decimal comma, space before the sign). */
export function pct(value: number, locale: Locale): string {
  const n = String(value);
  return locale === "es" ? `${n.replace(".", ",")} %` : `${n}%`;
}
