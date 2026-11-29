import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast, parseTokens } from "./helpers/contrast";

const css = readFileSync("src/styles/tokens.css", "utf8");
const themes = {
  dark: parseTokens(css, ":root"),
  light: parseTokens(css, ':root[data-theme="light"]'),
};

const text: [string, string][] = [
  ["--text", "--bg"],
  ["--text", "--surface"],
  ["--text-muted", "--bg"],
  ["--text-muted", "--surface"],
  ["--text-muted", "--surface-2"],
];
const ui: [string, string][] = [
  ["--accent-a", "--bg"],
  ["--accent-b", "--bg"],
  ["--focus", "--bg"],
];

// Primary buttons paint --on-accent text over both stops of the (theme-independent) gradient.
const gradientStops = ["#b3a6f7", "#7fe0d6"];

for (const [name, t] of Object.entries(themes)) {
  describe(`${name} theme contrast`, () => {
    it.each(text)("%s on %s >= 4.5", (fg, bg) => {
      expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5);
    });
    it.each(gradientStops)("--on-accent on gradient stop %s >= 4.5", (stop) => {
      expect(contrast(t["--on-accent"], stop)).toBeGreaterThanOrEqual(4.5);
    });
    it.each(ui)("%s on %s >= 3", (fg, bg) => {
      expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(3);
    });
  });
}
