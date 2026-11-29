/**
 * Invented, rounded figures for the "worked example" and the calculator on the AI Value Assessment page.
 * Scenario: a Spanish-language contact center answering tier-1 questions over chat and WhatsApp in Colombia.
 * They are NOT client data and must always be shown labelled "Illustrative". Several inputs (volume,
 * automation share, build and running cost) are deliberate estimates, not sourced benchmarks.
 */
export interface RoiInputs {
  tasksPerMonth: number;
  minutesPerTask: number;
  /** Loaded cost of one productive hour, in the preset's currency. */
  ratePerHour: number;
  projectCost: number;
  /** Maintenance, model API and hosting per year. */
  runningCostPerYear: number;
  /** WhatsApp Business messaging fees per year. */
  whatsappCostPerYear: number;
}

/** Illustrative exchange rate used to keep COP and USD presets consistent. */
export const ROI_FX = 3300;

export const ROI_PRESETS = {
  /** One channel, FAQs and order/status questions, lean team. Default for the page. */
  small: {
    cop: { tasksPerMonth: 5000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 40000000, runningCostPerYear: 12000000, whatsappCostPerYear: 3000000 },
    usd: { tasksPerMonth: 5000, minutesPerTask: 8, ratePerHour: 6.67, projectCost: 12000, runningCostPerYear: 3600, whatsappCostPerYear: 900 },
  },
  medium: {
    cop: { tasksPerMonth: 20000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 132000000, runningCostPerYear: 54000000, whatsappCostPerYear: 12000000 },
    usd: { tasksPerMonth: 20000, minutesPerTask: 8, ratePerHour: 6.67, projectCost: 40000, runningCostPerYear: 16400, whatsappCostPerYear: 3600 },
  },
} as const satisfies Record<string, Record<"cop" | "usd", RoiInputs>>;

/** Share of the work the solution handles end to end. */
export const ROI_YIELDS = { conservative: 0.2, base: 0.35, optimistic: 0.5 } as const;

export interface RoiScenario {
  annualGross: number;
  netBenefit: number;
  /** Null when the net benefit is zero or negative (the project never pays back). */
  paybackMonths: number | null;
  firstYearRoi: number;
}

/** Non-finite or negative values behave as zero. */
const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function roiScenario(inputs: RoiInputs, yieldRate: number): RoiScenario {
  const tasks = clean(inputs.tasksPerMonth);
  const minutes = clean(inputs.minutesPerTask);
  const rate = clean(inputs.ratePerHour);
  const project = clean(inputs.projectCost);
  const running = clean(inputs.runningCostPerYear) + clean(inputs.whatsappCostPerYear);
  const hoursPerYear = (tasks * 12 * minutes) / 60;
  const annualGross = Math.round(hoursPerYear * rate * clean(yieldRate));
  const netBenefit = annualGross - running;
  return {
    annualGross,
    netBenefit,
    paybackMonths: netBenefit > 0 ? project / (netBenefit / 12) : null,
    firstYearRoi: project > 0 ? (netBenefit - project) / project : 0,
  };
}
