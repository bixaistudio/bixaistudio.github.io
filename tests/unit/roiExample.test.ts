import { describe, expect, it } from "vitest";
import { ROI_INPUTS, ROI_YIELDS, roiScenario } from "../../src/content/roiExample";

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

describe("illustrative ROI example", () => {
  it("uses the invented round inputs", () => {
    expect(ROI_INPUTS).toEqual({ tasksPerMonth: 8000, minutesPerTask: 6, loadedRatePerHour: 8, projectCost: 30000, runningCostPerYear: 12000 });
    expect(ROI_YIELDS).toEqual({ conservative: 0.6, base: 0.8, optimistic: 0.9 });
  });
  it("base case", () => {
    const s = roiScenario(ROI_YIELDS.base);
    expect(s.netBenefit).toBe(49440);
    expect(r1(s.paybackMonths)).toBe(7.3);
    expect(r2(s.firstYearRoi)).toBe(0.65);
  });
  it("conservative case", () => {
    const s = roiScenario(ROI_YIELDS.conservative);
    expect(s.netBenefit).toBe(34080);
    expect(r1(s.paybackMonths)).toBe(10.6);
    expect(r2(s.firstYearRoi)).toBe(0.14);
  });
  it("optimistic case", () => {
    const s = roiScenario(ROI_YIELDS.optimistic);
    expect(s.netBenefit).toBe(57120);
    expect(r1(s.paybackMonths)).toBe(6.3);
    expect(r2(s.firstYearRoi)).toBe(0.9);
  });
});
