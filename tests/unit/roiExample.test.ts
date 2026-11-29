import { describe, expect, it } from "vitest";
import { ROI_PRESETS, ROI_YIELDS, roiScenario } from "../../src/content/roiExample";

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;
const small = ROI_PRESETS.small;
const medium = ROI_PRESETS.medium;

describe("illustrative ROI presets", () => {
  it("medium preset inputs", () => {
    expect(medium.cop).toEqual({ tasksPerMonth: 20000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 132000000, runningCostPerYear: 54000000, whatsappCostPerYear: 12000000 });
    expect(medium.usd).toEqual({ tasksPerMonth: 20000, minutesPerTask: 8, ratePerHour: 6.67, projectCost: 40000, runningCostPerYear: 16400, whatsappCostPerYear: 3600 });
  });
  it("small preset inputs", () => {
    expect(small.cop).toEqual({ tasksPerMonth: 5000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 40000000, runningCostPerYear: 12000000, whatsappCostPerYear: 3000000 });
    expect(small.usd).toEqual({ tasksPerMonth: 5000, minutesPerTask: 8, ratePerHour: 6.67, projectCost: 12000, runningCostPerYear: 3600, whatsappCostPerYear: 900 });
  });
  it("yields", () => {
    expect(ROI_YIELDS).toEqual({ conservative: 0.2, base: 0.35, optimistic: 0.5 });
  });
});

describe("small COP (default preset)", () => {
  it("base", () => {
    const s = roiScenario(small.cop, ROI_YIELDS.base);
    expect(s.netBenefit).toBe(46600000);
    expect(r1(s.paybackMonths!)).toBe(10.3);
    expect(s.firstYearRoi).toBeCloseTo(0.165, 3);
  });
  it("conservative", () => {
    const s = roiScenario(small.cop, ROI_YIELDS.conservative);
    expect(s.netBenefit).toBe(20200000);
    expect(r1(s.paybackMonths!)).toBe(23.8);
    expect(s.firstYearRoi).toBeCloseTo(-0.495, 3);
  });
  it("optimistic", () => {
    const s = roiScenario(small.cop, ROI_YIELDS.optimistic);
    expect(s.netBenefit).toBe(73000000);
    expect(r1(s.paybackMonths!)).toBe(6.6);
    expect(s.firstYearRoi).toBeCloseTo(0.825, 3);
  });
  it("USD base is consistent with COP base", () => {
    const c = roiScenario(small.cop, ROI_YIELDS.base);
    const u = roiScenario(small.usd, ROI_YIELDS.base);
    expect(Math.abs(u.paybackMonths! - c.paybackMonths!)).toBeLessThan(0.3);
  });
  it("very low volume does not pay back within two years", () => {
    const s = roiScenario({ ...small.cop, tasksPerMonth: 2000 }, ROI_YIELDS.base);
    expect(s.paybackMonths!).toBeGreaterThan(24);
  });
});

describe("medium COP", () => {
  it("base", () => {
    const s = roiScenario(medium.cop, ROI_YIELDS.base);
    expect(s.netBenefit).toBe(180400000);
    expect(r1(s.paybackMonths!)).toBe(8.8);
    expect(r2(s.firstYearRoi)).toBe(0.37);
  });
  it("conservative", () => {
    const s = roiScenario(medium.cop, ROI_YIELDS.conservative);
    expect(s.netBenefit).toBe(74800000);
    expect(r1(s.paybackMonths!)).toBe(21.2);
    expect(r2(s.firstYearRoi)).toBe(-0.43);
  });
  it("optimistic", () => {
    const s = roiScenario(medium.cop, ROI_YIELDS.optimistic);
    expect(s.netBenefit).toBe(286000000);
    expect(r1(s.paybackMonths!)).toBe(5.5);
    expect(r2(s.firstYearRoi)).toBe(1.17);
  });
});

describe("edge inputs", () => {
  it("zero volume has null payback and finite outputs", () => {
    const s = roiScenario({ ...small.cop, tasksPerMonth: 0 }, 0.35);
    expect(s.paybackMonths).toBeNull();
    expect(Number.isFinite(s.firstYearRoi)).toBe(true);
    expect(Number.isFinite(s.netBenefit)).toBe(true);
  });
  it("negative and NaN inputs behave as zero", () => {
    const neg = roiScenario({ ...small.cop, tasksPerMonth: -5 }, 0.35);
    const zero = roiScenario({ ...small.cop, tasksPerMonth: 0 }, 0.35);
    expect(neg).toEqual(zero);
    const nan = roiScenario({ ...small.cop, minutesPerTask: Number.NaN }, 0.35);
    expect(Number.isFinite(nan.netBenefit)).toBe(true);
    expect(Number.isNaN(nan.firstYearRoi)).toBe(false);
  });
});
