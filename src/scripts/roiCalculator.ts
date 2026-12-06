import { ROI_YIELDS, roiScenario, type RoiInputs } from "../content/roiExample";

const FIELDS = ["tasksPerMonth", "minutesPerTask", "ratePerHour", "projectCost", "runningCostPerYear", "whatsappCostPerYear", "reviewCostPerYear"] as const;
const CASES = ["conservative", "base", "optimistic"] as const;

/** Reads the form's numeric fields. Blank, non-numeric or negative values become 0. */
export function readInputs(form: HTMLFormElement): RoiInputs {
  const get = (name: string) => {
    const raw = (form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "";
    const n = Number.parseFloat(raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  return {
    tasksPerMonth: get("tasksPerMonth"),
    minutesPerTask: get("minutesPerTask"),
    ratePerHour: get("ratePerHour"),
    projectCost: get("projectCost"),
    runningCostPerYear: get("runningCostPerYear"),
    whatsappCostPerYear: get("whatsappCostPerYear"),
    reviewCostPerYear: get("reviewCostPerYear"),
  };
}

function render(root: HTMLElement, form: HTMLFormElement): void {
  const tag = root.dataset.locale === "es" ? "es-CO" : "en-US";
  const money = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 });
  const one = new Intl.NumberFormat(tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const inputs = readInputs(form);
  for (const c of CASES) {
    const s = roiScenario(inputs, ROI_YIELDS[c]);
    const set = (out: string, text: string) => {
      const el = root.querySelector(`[data-out="${out}"][data-case="${c}"]`);
      if (el) el.textContent = text;
    };
    set("net", money.format(s.netBenefit));
    set("payback", s.paybackMonths === null ? "n/a" : one.format(s.paybackMonths));
    set("roi", `${Math.round(s.firstYearRoi * 100)}%`);
  }
}

function fill(form: HTMLFormElement, preset: Partial<Record<(typeof FIELDS)[number], number>>): void {
  for (const f of FIELDS) {
    const el = form.elements.namedItem(f) as HTMLInputElement | null;
    if (el && preset[f] !== undefined) el.value = String(preset[f]);
  }
}

/** Progressive enhancement: reveals the form, then recalculates on every edit and size change. */
export function initRoiCalculator(root: HTMLElement): void {
  const form = root.querySelector<HTMLFormElement>("form[data-calc-form]");
  if (!form) return;
  root.hidden = false;
  form.hidden = false;
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("input", () => render(root, form));
  form.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === "size" && t.checked) {
      const raw = root.dataset[t.value === "medium" ? "presetMedium" : "presetSmall"];
      if (raw) fill(form, JSON.parse(raw));
    }
    render(root, form);
  });
  render(root, form);
}
