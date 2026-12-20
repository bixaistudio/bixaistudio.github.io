export type CaseKey = "maver" | "passport" | "convatec";

/** Whether the technology/stack section should render at all. */
export function showStack(stack: readonly string[]): boolean {
  return stack.length > 0;
}

/** "case-maver" -> "maver". Throws for non-case route keys. */
export function caseKeyFromRoute(routeKey: string): CaseKey {
  const key = routeKey.replace(/^case-/, "");
  if (key === "maver" || key === "passport" || key === "convatec") return key;
  throw new Error(`Not a case route key: ${routeKey}`);
}

/** External client sites (URLs, not copy). Convatec intentionally has none. */
export const CLIENT_LINKS: Partial<Record<CaseKey, string>> = {
  maver: "https://www.invmaver.com",
  passport: "https://passporttechnology.com",
};
