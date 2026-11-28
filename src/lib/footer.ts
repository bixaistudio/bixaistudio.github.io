/** Fill the `{year}` placeholder of the dictionary footer string. Throws if absent. */
export function formatFooterRights(template: string, year: number): string {
  if (!template.includes("{year}")) throw new Error("footer.rights is missing the {year} placeholder");
  return template.replace("{year}", String(year));
}
