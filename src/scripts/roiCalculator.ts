import { ROI_YIELDS, breakEven, costPerContact, linePosition, minShareLabel, roiScenario, type RoiInputs } from "../content/roiExample";
import { CALC_SUMMARY_KEY, buildSummary } from "../lib/calcSummary";
import { whatsappHref } from "../lib/whatsapp";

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
  const small = new Intl.NumberFormat(tag, { maximumFractionDigits: 2 });
  const one = new Intl.NumberFormat(tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const na = root.dataset.na ?? "n/a";
  const pct = (n: number) => `${n}%`;
  /** Absurd inputs can overflow to Infinity or NaN: show the n/a text instead. */
  const fin = (n: number, f: (v: number) => string) => (Number.isFinite(n) ? f(n) : na);
  const inputs = readInputs(form);
  const be = breakEven(inputs);

  const line = (out: string, share: number | undefined) => {
    const el = root.querySelector<HTMLElement>(`[data-out="${out}"]`);
    if (!el) return;
    if (share === undefined || !Number.isFinite(share)) el.textContent = na;
    else if (share > 1) el.textContent = el.dataset.over ?? na;
    else el.textContent = (el.dataset.template ?? "{share}").replace("{share}", pct(minShareLabel(share)));
  };
  line("be-headline", be?.year1Share);
  line("be-run", be?.runCostShare);
  line("be-year3", be?.year3Share);

  const c = costPerContact(inputs);
  const costText = Number.isFinite(c) ? (c < 100 ? small : money).format(c) : na;
  const cost = root.querySelector<HTMLElement>('[data-out="costPerContact"]');
  if (cost) cost.textContent = (cost.dataset.template ?? "{amount}").replace("{amount}", costText);

  // Summary the visitor can choose to send; it only leaves the browser when they click a send link.
  const cur = root.dataset.currency ?? "";
  const amount = (n: number) => fin(n, (v) => `${cur} ${money.format(v)}`.trim());
  const y1 = be?.year1Share;
  const summary = buildSummary(root.dataset.summary ?? "", {
    tasks: fin(inputs.tasksPerMonth, (v) => money.format(v)),
    minutes: fin(inputs.minutesPerTask, (v) => small.format(v)),
    costPerContact: costText === na ? na : `${cur} ${costText}`.trim(),
    project: amount(inputs.projectCost),
    runCost: amount(inputs.runningCostPerYear + inputs.whatsappCostPerYear + inputs.reviewCostPerYear),
    breakEven: y1 === undefined || !Number.isFinite(y1) ? na : y1 > 1 ? "> 100%" : pct(minShareLabel(y1)),
  });
  root.dataset.lastSummary = summary;
  const wa = root.querySelector<HTMLAnchorElement>('a[data-send="whatsapp"]');
  if (wa) wa.href = whatsappHref(summary);

  for (const k of CASES) {
    const s = roiScenario(inputs, ROI_YIELDS[k]);
    const set = (out: string, text: string) => {
      const el = root.querySelector(`[data-out="${out}"][data-case="${k}"]`);
      if (el) el.textContent = text;
    };
    const pos = linePosition(ROI_YIELDS[k], be ? be.year1Share : null);
    set("share", pct(Math.round(ROI_YIELDS[k] * 100)));
    const lineOk = be !== null && Number.isFinite(be.year1Share);
    set("position", lineOk ? (root.getAttribute(`data-pos-${pos}`) ?? pos) : na);
    set("net", fin(s.netBenefit, (v) => money.format(v)));
    set("threeYear", fin(s.threeYearNet, (v) => money.format(v)));
    set("payback", s.paybackMonths === null ? na : fin(s.paybackMonths, (v) => one.format(v)));
    set("roi", fin(s.firstYearRoi, (v) => pct(Math.round(v * 100))));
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
  root.querySelector<HTMLAnchorElement>('a[data-send="form"]')?.addEventListener("click", () => {
    try {
      sessionStorage.setItem(CALC_SUMMARY_KEY, root.dataset.lastSummary ?? "");
    } catch {
      // Storage blocked (private mode, policy): the link still opens the contact page, just without the pre-fill.
    }
  });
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
