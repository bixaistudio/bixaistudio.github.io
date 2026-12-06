import { beforeEach, describe, expect, it } from "vitest";
import { initRoiCalculator, readInputs } from "../../../src/scripts/roiCalculator";
import { ROI_PRESETS } from "../../../src/content/roiExample";

const FIELDS = ["tasksPerMonth", "minutesPerTask", "ratePerHour", "projectCost", "runningCostPerYear", "whatsappCostPerYear", "reviewCostPerYear"] as const;

function mount(locale: "es" | "en") {
  const cur = locale === "es" ? "cop" : "usd";
  const small = ROI_PRESETS.small[cur];
  const medium = ROI_PRESETS.medium[cur];
  const cases = ["conservative", "base", "optimistic"];
  document.body.innerHTML = `
    <section hidden data-calculator data-locale="${locale}" data-preset-small='${JSON.stringify(small)}' data-preset-medium='${JSON.stringify(medium)}'>
      <form hidden data-calc-form>
        <input type="radio" name="size" value="small" checked><input type="radio" name="size" value="medium">
        ${FIELDS.map((f) => `<input type="number" name="${f}" value="${small[f]}">`).join("")}
      </form>
      <div aria-live="polite">
        ${["net", "payback", "roi"].map((o) => cases.map((c) => `<span data-out="${o}" data-case="${c}"></span>`).join("")).join("")}
      </div>
    </section>`;
  return document.querySelector<HTMLElement>("[data-calculator]")!;
}
const out = (root: HTMLElement, o: string, c: string) => root.querySelector(`[data-out="${o}"][data-case="${c}"]`)!.textContent;
const set = (root: HTMLElement, name: string, value: string) => {
  const el = root.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
};

describe("readInputs", () => {
  it("maps blank, text and negative values to 0", () => {
    const root = mount("es");
    const form = root.querySelector("form")!;
    set(root, "tasksPerMonth", "");
    set(root, "minutesPerTask", "abc");
    set(root, "ratePerHour", "-5");
    const v = readInputs(form);
    expect(v.tasksPerMonth).toBe(0);
    expect(v.minutesPerTask).toBe(0);
    expect(v.ratePerHour).toBe(0);
    expect(v.projectCost).toBe(ROI_PRESETS.small.cop.projectCost);
  });
});

describe("initRoiCalculator", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("reveals the form and renders small-preset results", () => {
    const root = mount("es");
    initRoiCalculator(root);
    expect(root.querySelector("form")!.hasAttribute("hidden")).toBe(false);
    expect(root.hasAttribute("hidden")).toBe(false); // whole section is revealed only when the script runs
    expect(out(root, "payback", "base")).toBe("11,8");
  });

  it("formats English with a decimal point", () => {
    const root = mount("en");
    initRoiCalculator(root);
    expect(out(root, "payback", "base")).toBe("11.6");
  });

  it("shows n/a and never NaN or Infinity when volume is zero", () => {
    const root = mount("es");
    initRoiCalculator(root);
    set(root, "tasksPerMonth", "0");
    for (const c of ["conservative", "base", "optimistic"]) {
      expect(out(root, "payback", c)).toBe("n/a");
    }
    expect(root.textContent).not.toMatch(/NaN|Infinity/);
  });

  it("switching to medium refills the fields and recalculates", () => {
    const root = mount("es");
    initRoiCalculator(root);
    const medium = root.querySelector<HTMLInputElement>('input[name="size"][value="medium"]')!;
    medium.checked = true;
    medium.dispatchEvent(new Event("change", { bubbles: true }));
    expect(root.querySelector<HTMLInputElement>('input[name="tasksPerMonth"]')!.value).toBe(String(ROI_PRESETS.medium.cop.tasksPerMonth));
    expect(out(root, "payback", "base")).toBe("9,8");
  });
});
