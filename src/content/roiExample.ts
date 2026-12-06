/**
 * Invented, rounded figures for the "worked example" and the calculator on the AI Value Assessment page.
 * Scenario: a Spanish-language contact center answering tier-1 questions over chat and WhatsApp in Colombia.
 * They are NOT client data and must always be shown labelled "Illustrative". Several inputs (volume,
 * automation share, build, running and review cost) are deliberate estimates, not sourced benchmarks.
 * The calculator leads with break-even: costs come from a quote the reader can know; the share the
 * assistant really resolves is what nobody knows before a pilot.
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
  /** The client's own team time reviewing answers and keeping content current, per year. */
  reviewCostPerYear: number;
}

/** Illustrative exchange rate used to keep COP and USD presets consistent. */
export const ROI_FX = 3300;

export const ROI_PRESETS = {
  /** One channel, FAQs and order/status questions, lean team. Default for the page. */
  small: {
    cop: { tasksPerMonth: 5000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 40000000, runningCostPerYear: 12000000, whatsappCostPerYear: 3000000, reviewCostPerYear: 6000000 },
    usd: { tasksPerMonth: 5000, minutesPerTask: 8, ratePerHour: 6.67, projectCost: 12000, runningCostPerYear: 3600, whatsappCostPerYear: 900, reviewCostPerYear: 1800 },
  },
  medium: {
    cop: { tasksPerMonth: 20000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 132000000, runningCostPerYear: 54000000, whatsappCostPerYear: 12000000, reviewCostPerYear: 18000000 },
    usd: { tasksPerMonth: 20000, minutesPerTask: 8, ratePerHour: 6.67, projectCost: 40000, runningCostPerYear: 16400, whatsappCostPerYear: 3600, reviewCostPerYear: 5500 },
  },
} as const satisfies Record<string, Record<"cop" | "usd", RoiInputs>>;

/** Share of the work the solution resolves end to end. */
export const ROI_YIELDS = { conservative: 0.2, base: 0.35, optimistic: 0.5 } as const;

export interface RoiScenario {
  annualGross: number;
  netBenefit: number;
  /** Null when the net benefit is zero or negative (the project never pays back). */
  paybackMonths: number | null;
  firstYearRoi: number;
  /** Three years of net benefit minus the project cost. */
  threeYearNet: number;
}

/** Non-finite or negative values behave as zero. */
const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/** What the contacts cost in people time today, per year. */
const annualHumanCost = (i: RoiInputs) => ((clean(i.tasksPerMonth) * 12 * clean(i.minutesPerTask)) / 60) * clean(i.ratePerHour);
const annualRunCost = (i: RoiInputs) => clean(i.runningCostPerYear) + clean(i.whatsappCostPerYear) + clean(i.reviewCostPerYear);

export function roiScenario(inputs: RoiInputs, yieldRate: number): RoiScenario {
  const project = clean(inputs.projectCost);
  const annualGross = Math.round(annualHumanCost(inputs) * clean(yieldRate));
  const netBenefit = annualGross - annualRunCost(inputs);
  return {
    annualGross,
    netBenefit,
    paybackMonths: netBenefit > 0 ? project / (netBenefit / 12) : null,
    firstYearRoi: project > 0 ? (netBenefit - project) / project : 0,
    threeYearNet: 3 * netBenefit - project,
  };
}

/** Minimum share of contacts the assistant must resolve to cover costs over each horizon. */
export interface BreakEven {
  runCostShare: number;
  year1Share: number;
  year3Share: number;
}

/** Null when today's contacts cost nothing (no volume, time or rate), so no share can pay anything back. */
export function breakEven(inputs: RoiInputs): BreakEven | null {
  const human = annualHumanCost(inputs);
  if (human <= 0) return null;
  const run = annualRunCost(inputs);
  const project = clean(inputs.projectCost);
  return {
    runCostShare: run / human,
    year1Share: (run + project) / human,
    year3Share: (3 * run + project) / (3 * human),
  };
}

/** People-time cost of one contact today. */
export function costPerContact(inputs: RoiInputs): number {
  return (clean(inputs.minutesPerTask) / 60) * clean(inputs.ratePerHour);
}

/** A break-even share is a minimum, so it is shown as a whole percent rounded up. */
export function minShareLabel(share: number): number {
  return Math.ceil(share * 100 - 1e-9);
}

export type LinePosition = "above" | "at" | "below";

/** Where a scenario's share sits against a break-even line; within one point either way is "at". */
export function linePosition(share: number, threshold: number | null): LinePosition {
  if (threshold === null || threshold > 1) return "below";
  // Compare in tenths of a point so that exactly one point either side is treated the same despite float error.
  if (Math.round(Math.abs(share - threshold) * 1000) <= 10) return "at";
  return share > threshold ? "above" : "below";
}
