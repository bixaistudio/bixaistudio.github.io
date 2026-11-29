/**
 * Invented, round figures for the "worked example" on the AI Value Assessment page.
 * They are NOT client data and must always be shown labelled "Illustrative". The page renders
 * everything from these constants and `roiScenario`, so the numbers cannot drift from the formulas.
 */
export const ROI_INPUTS = {
  tasksPerMonth: 8000,
  minutesPerTask: 6,
  loadedRatePerHour: 8,
  projectCost: 30000,
  runningCostPerYear: 12000,
} as const;

/** Share of the work the solution handles end to end. */
export const ROI_YIELDS = { conservative: 0.65, base: 0.75, optimistic: 0.9 } as const;

export interface RoiScenario {
  annualGross: number;
  netBenefit: number;
  paybackMonths: number;
  firstYearRoi: number;
}

export function roiScenario(yieldRate: number): RoiScenario {
  const i = ROI_INPUTS;
  const hoursPerYear = (i.tasksPerMonth * 12 * i.minutesPerTask) / 60;
  const annualGross = Math.round(hoursPerYear * i.loadedRatePerHour * yieldRate);
  const netBenefit = annualGross - i.runningCostPerYear;
  return {
    annualGross,
    netBenefit,
    paybackMonths: i.projectCost / (netBenefit / 12),
    firstYearRoi: (netBenefit - i.projectCost) / i.projectCost,
  };
}
