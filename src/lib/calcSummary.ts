/** sessionStorage key for the calculator summary handed to the contact form (kept only in the browser). */
export const CALC_SUMMARY_KEY = "bixai:calc-summary";

/** Replaces every `{key}` with its value; unknown placeholders are left as they are. */
export function buildSummary(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? values[k] : m));
}
