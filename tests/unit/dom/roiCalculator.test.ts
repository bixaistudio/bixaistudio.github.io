import { beforeEach, describe, expect, it, vi } from "vitest";
import { initRoiCalculator, readInputs } from "../../../src/scripts/roiCalculator";
import { ROI_PRESETS } from "../../../src/content/roiExample";
import { CALC_SUMMARY_KEY, buildSummary } from "../../../src/lib/calcSummary";

const FIELDS = ["tasksPerMonth", "minutesPerTask", "ratePerHour", "projectCost", "runningCostPerYear", "whatsappCostPerYear", "reviewCostPerYear"] as const;
const CASES = ["conservative", "base", "optimistic"] as const;
const OUTS = ["share", "position", "net", "threeYear", "payback", "roi"] as const;
const TXT = { na: "NA_TXT", above: "POS_ABOVE", at: "POS_AT", below: "POS_BELOW" };

function mount(locale: "es" | "en") {
  const cur = locale === "es" ? "cop" : "usd";
  const small = ROI_PRESETS.small[cur];
  const medium = ROI_PRESETS.medium[cur];
  const be = (key: string, label: string) =>
    `<p data-out="${key}" data-template="${label} {share}" data-over="${label} OVER_TXT"></p>`;
  document.body.innerHTML = `
    <section hidden data-calculator data-locale="${locale}" data-na="${TXT.na}" data-pos-above="${TXT.above}" data-pos-at="${TXT.at}" data-pos-below="${TXT.below}" data-currency="${cur.toUpperCase()}" data-summary="SUM {tasks}|{minutes}|{costPerContact}|{project}|{runCost}|{breakEven}"
      data-preset-small='${JSON.stringify(small)}' data-preset-medium='${JSON.stringify(medium)}'>
      <form hidden data-calc-form>
        <input type="radio" name="size" value="small" checked><input type="radio" name="size" value="medium">
        ${FIELDS.map((f) => `<input type="number" name="${f}" value="${small[f]}">`).join("")}
      </form>
      <div aria-live="polite">
        ${be("be-headline", "HEAD")}${be("be-run", "RUN")}${be("be-year3", "Y3")}
        <p data-out="costPerContact" data-template="COST {amount}"></p>
        ${OUTS.map((o) => CASES.map((c) => `<span data-out="${o}" data-case="${c}"></span>`).join("")).join("")}
      </div>
      <a data-send="whatsapp" target="_blank" rel="noopener" href="https://wa.me/573166182161">wa</a>
      <a data-send="form" href="#contact">form</a>
    </section>`;
  return document.querySelector<HTMLElement>("[data-calculator]")!;
}
const out = (root: HTMLElement, o: string, c: string) => root.querySelector(`[data-out="${o}"][data-case="${c}"]`)!.textContent;
const line = (root: HTMLElement, o: string) => root.querySelector(`[data-out="${o}"]`)!.textContent;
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
    expect(v.reviewCostPerYear).toBe(ROI_PRESETS.small.cop.reviewCostPerYear);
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
    expect(line(root, "be-headline")).toMatch(/^HEAD 35\s?%$/);
  });

  it("leads with break-even, rounded up", () => {
    const root = mount("es");
    initRoiCalculator(root);
    expect(line(root, "be-headline")).toMatch(/^HEAD 35\s?%$/);
    expect(line(root, "be-run")).toMatch(/^RUN 12\s?%$/);
    expect(line(root, "be-year3")).toMatch(/^Y3 20\s?%$/);
  });

  it("places each scenario against the year-1 line honestly", () => {
    const root = mount("es");
    initRoiCalculator(root);
    expect(out(root, "position", "conservative")).toBe(TXT.below);
    expect(out(root, "position", "base")).toBe(TXT.at);
    expect(out(root, "position", "optimistic")).toBe(TXT.above);
  });

  it("shows share, 3-year net and cost per contact", () => {
    const root = mount("es");
    initRoiCalculator(root);
    expect(out(root, "share", "base")).toMatch(/^35\s?%$/);
    expect(out(root, "threeYear", "base")).toBe("81.800.000");
    expect(line(root, "costPerContact")).toContain("2.933");
  });

  it("shows the n/a text and never NaN or Infinity when volume is zero", () => {
    const root = mount("es");
    initRoiCalculator(root);
    set(root, "tasksPerMonth", "0");
    for (const c of CASES) expect(out(root, "payback", c)).toBe(TXT.na);
    for (const o of ["be-headline", "be-run", "be-year3"]) expect(line(root, o)).toBe(TXT.na);
    for (const c of CASES) expect(out(root, "position", c)).toBe(TXT.na);
    expect(root.textContent).not.toMatch(/NaN|Infinity/);
  });

  it("never shows NaN or Infinity with absurdly large inputs", () => {
    const root = mount("es");
    initRoiCalculator(root);
    for (const f of ["tasksPerMonth", "ratePerHour", "runningCostPerYear", "whatsappCostPerYear"]) set(root, f, "1e308");
    expect(root.textContent).not.toMatch(/NaN|Infinity|∞/);
  });

  it("says over 100% when costs exceed what the contacts cost today", () => {
    const root = mount("es");
    initRoiCalculator(root);
    set(root, "tasksPerMonth", "100");
    expect(line(root, "be-headline")).toBe("HEAD OVER_TXT");
    expect(line(root, "be-run")).toBe("RUN OVER_TXT");
    expect(line(root, "be-year3")).toBe("Y3 OVER_TXT");
    for (const c of CASES) expect(out(root, "position", c)).toBe(TXT.below);
  });

  it("switching to medium refills the fields and recalculates", () => {
    const root = mount("es");
    initRoiCalculator(root);
    const medium = root.querySelector<HTMLInputElement>('input[name="size"][value="medium"]')!;
    medium.checked = true;
    medium.dispatchEvent(new Event("change", { bubbles: true }));
    expect(root.querySelector<HTMLInputElement>('input[name="tasksPerMonth"]')!.value).toBe(String(ROI_PRESETS.medium.cop.tasksPerMonth));
    expect(root.querySelector<HTMLInputElement>('input[name="reviewCostPerYear"]')!.value).toBe(String(ROI_PRESETS.medium.cop.reviewCostPerYear));
    expect(out(root, "payback", "base")).toBe("9,8");
    expect(line(root, "be-headline")).toMatch(/^HEAD 31\s?%$/);
  });
});

describe("buildSummary", () => {
  it("replaces known placeholders and leaves unknown ones", () => {
    expect(buildSummary("a {x} {y}", { x: "1" })).toBe("a 1 {y}");
  });
});

describe("send your numbers", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    sessionStorage.clear();
  });
  const waText = (root: HTMLElement) => {
    const href = root.querySelector<HTMLAnchorElement>('a[data-send="whatsapp"]')!.getAttribute("href")!;
    expect(href.startsWith("https://wa.me/573166182161?text=")).toBe(true);
    return new URL(href).searchParams.get("text")!;
  };

  it("WhatsApp link carries the visitor's numbers and break-even", () => {
    const root = mount("es");
    initRoiCalculator(root);
    expect(waText(root)).toBe("SUM 5.000|8|COP 2.933|COP 40.000.000|COP 21.000.000|35%");
  });

  it("WhatsApp link follows edits", () => {
    const root = mount("es");
    initRoiCalculator(root);
    set(root, "tasksPerMonth", "6000");
    expect(waText(root)).toContain("SUM 6.000|");
  });

  it("break-even reads as the n/a text when there is no line", () => {
    const root = mount("es");
    initRoiCalculator(root);
    set(root, "tasksPerMonth", "0");
    expect(waText(root).endsWith(`|${TXT.na}`)).toBe(true);
  });

  it("form link stores the summary for the contact page", () => {
    const root = mount("es");
    initRoiCalculator(root);
    root.querySelector<HTMLAnchorElement>('a[data-send="form"]')!.click();
    expect(sessionStorage.getItem(CALC_SUMMARY_KEY)).toBe("SUM 5.000|8|COP 2.933|COP 40.000.000|COP 21.000.000|35%");
  });

  it("form link still works when storage is blocked", () => {
    const root = mount("es");
    initRoiCalculator(root);
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const errors: unknown[] = [];
    const onError = (e: ErrorEvent) => errors.push(e.error);
    window.addEventListener("error", onError);
    root.querySelector<HTMLAnchorElement>('a[data-send="form"]')!.click();
    window.removeEventListener("error", onError);
    spy.mockRestore();
    expect(errors).toEqual([]);
  });
});
