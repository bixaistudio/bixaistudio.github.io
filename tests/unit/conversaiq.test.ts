import { describe, expect, it } from "vitest";
import { t } from "../../src/i18n";

const words = { es: [/llamada/i, /chat/i, /correo/i], en: [/call/i, /chat/i, /email/i] } as const;

describe.each(["es", "en"] as const)("ConversaIQ covers three channels (%s)", (l) => {
  const d = t(l);
  const c = d.conversaiq;

  it("names calls, chat and email wherever the product is introduced", () => {
    for (const text of [c.tagline, c.body, c.howSteps[0], c.ctaBody, d.home.product.body, d.meta.conversaiq.description])
      for (const w of words[l]) expect(text).toMatch(w);
    expect(c.channels.items).toHaveLength(3);
  });

  it("no longer presents itself as voice only", () => {
    expect(JSON.stringify([c, d.home.product, d.meta.conversaiq])).not.toMatch(/speech analytics|analítica de voz/i);
  });

  it("ties Maver to calls only, because it does not use the other channels", () => {
    expect(c.builtFor).toMatch(l === "es" ? /llamadas de Maver/ : /Maver's call/);
    expect(JSON.stringify(d.cases.maver)).not.toMatch(/\bchats?\b|\bemails?\b|correos?/i);
  });

  it("promises exported files, not a live connection to each platform", () => {
    expect(c.channels.note).toMatch(l === "es" ? /archivos/ : /files/);
  });

  it("says the preview is real screens with invented data", () => {
    expect(c.mockupsNote).toMatch(l === "es" ? /^Ilustrativo: pantallas reales.*datos inventados/ : /^Illustrative: real.*invented data/);
    for (const s of Object.values(c.mockups)) expect(s.alt.length).toBeGreaterThan(40);
  });
});
