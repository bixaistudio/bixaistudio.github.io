import { describe, expect, it } from "vitest";
import { ROI_PRESETS, ROI_YIELDS, breakEven, costPerContact, linePosition, minShareLabel, roiScenario } from "../../src/content/roiExample";

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;
const small = ROI_PRESETS.small;
const medium = ROI_PRESETS.medium;

describe("illustrative ROI presets", () => {
  it("medium preset inputs", () => {
    expect(medium.cop).toEqual({ tasksPerMonth: 20000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 132000000, runningCostPerYear: 54000000, whatsappCostPerYear: 12000000, reviewCostPerYear: 18000000 });
    expect(medium.usd).toEqual({ tasksPerMonth: 20000, minutesPerTask: 8, ratePerHour: 6.67, projectCost: 40000, runningCostPerYear: 16400, whatsappCostPerYear: 3600, reviewCostPerYear: 5500 });
  });
  it("small preset inputs", () => {
    expect(small.cop).toEqual({ tasksPerMonth: 5000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 40000000, runningCostPerYear: 12000000, whatsappCostPerYear: 3000000, reviewCostPerYear: 6000000 });
    expect(small.usd).toEqual({ tasksPerMonth: 5000, minutesPerTask: 8, ratePerHour: 6.67, projectCost: 12000, runningCostPerYear: 3600, whatsappCostPerYear: 900, reviewCostPerYear: 1800 });
  });
  it("yields", () => {
    expect(ROI_YIELDS).toEqual({ conservative: 0.2, base: 0.35, optimistic: 0.5 });
  });
});

describe("small COP (default preset)", () => {
  it("base", () => {
    const s = roiScenario(small.cop, ROI_YIELDS.base);
    expect(s.netBenefit).toBe(40600000);
    expect(r1(s.paybackMonths!)).toBe(11.8);
    expect(s.firstYearRoi).toBeCloseTo(0.015, 3);
    expect(s.threeYearNet).toBe(81800000);
  });
  it("conservative", () => {
    const s = roiScenario(small.cop, ROI_YIELDS.conservative);
    expect(s.netBenefit).toBe(14200000);
    expect(r1(s.paybackMonths!)).toBe(33.8);
    expect(s.firstYearRoi).toBeCloseTo(-0.645, 3);
    expect(s.threeYearNet).toBe(2600000);
  });
  it("optimistic", () => {
    const s = roiScenario(small.cop, ROI_YIELDS.optimistic);
    expect(s.netBenefit).toBe(67000000);
    expect(r1(s.paybackMonths!)).toBe(7.2);
    expect(s.firstYearRoi).toBeCloseTo(0.675, 3);
    expect(s.threeYearNet).toBe(161000000);
  });
  it("USD base is consistent with COP base", () => {
    const c = roiScenario(small.cop, ROI_YIELDS.base);
    const u = roiScenario(small.usd, ROI_YIELDS.base);
    expect(r1(u.paybackMonths!)).toBe(11.6);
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
    expect(s.netBenefit).toBe(162400000);
    expect(r1(s.paybackMonths!)).toBe(9.8);
    expect(r2(s.firstYearRoi)).toBe(0.23);
  });
  it("conservative", () => {
    const s = roiScenario(medium.cop, ROI_YIELDS.conservative);
    expect(s.netBenefit).toBe(56800000);
    expect(r1(s.paybackMonths!)).toBe(27.9);
    expect(r2(s.firstYearRoi)).toBe(-0.57);
  });
  it("optimistic", () => {
    const s = roiScenario(medium.cop, ROI_YIELDS.optimistic);
    expect(s.netBenefit).toBe(268000000);
    expect(r1(s.paybackMonths!)).toBe(5.9);
    expect(r2(s.firstYearRoi)).toBe(1.03);
  });
  it("USD base payback matches", () => {
    expect(r1(roiScenario(medium.usd, ROI_YIELDS.base).paybackMonths!)).toBe(9.8);
  });
});

describe("break-even", () => {
  it("small COP shares", () => {
    const b = breakEven(small.cop)!;
    expect(b.runCostShare).toBeCloseTo(0.1193, 3);
    expect(b.year1Share).toBeCloseTo(0.3466, 3);
    expect(b.year3Share).toBeCloseTo(0.1951, 3);
  });
  it("medium COP year 1", () => {
    expect(breakEven(medium.cop)!.year1Share).toBeCloseTo(0.3068, 3);
  });
  it("is null with zero volume", () => {
    expect(breakEven({ ...small.cop, tasksPerMonth: 0 })).toBeNull();
  });
  it("year 1 equals running-cost share when the project costs nothing", () => {
    const b = breakEven({ ...small.cop, projectCost: 0 })!;
    expect(b.year1Share).toBe(b.runCostShare);
  });
  it("cost per contact today", () => {
    expect(costPerContact(small.cop)).toBeCloseTo(2933.33, 2);
  });
});

describe("display helpers", () => {
  it("minimum share rounds up to a whole percent", () => {
    expect(minShareLabel(0.3466)).toBe(35);
    expect(minShareLabel(0.35)).toBe(35);
    expect(minShareLabel(0.1193)).toBe(12);
  });
  it("position against the year-1 line", () => {
    expect(linePosition(0.35, 0.3466)).toBe("at");
    expect(linePosition(0.2, 0.3466)).toBe("below");
    expect(linePosition(0.5, 0.3466)).toBe("above");
    expect(linePosition(0.5, 1.2)).toBe("below");
    expect(linePosition(0.5, null)).toBe("below");
  });
  it("treats exactly one point either side of the line the same way", () => {
    expect(linePosition(0.35, 0.34)).toBe("at");
    expect(linePosition(0.35, 0.36)).toBe("at");
    expect(linePosition(0.2, 0.21)).toBe("at");
    expect(linePosition(0.2, 0.19)).toBe("at");
    expect(linePosition(0.35, 0.339)).toBe("above");
    expect(linePosition(0.35, 0.361)).toBe("below");
  });
});

describe("edge inputs", () => {
  it("zero volume has null payback and finite outputs", () => {
    const s = roiScenario({ ...small.cop, tasksPerMonth: 0 }, 0.35);
    expect(s.paybackMonths).toBeNull();
    expect(Number.isFinite(s.firstYearRoi)).toBe(true);
    expect(Number.isFinite(s.netBenefit)).toBe(true);
    expect(Number.isFinite(s.threeYearNet)).toBe(true);
  });
  it("negative and NaN inputs behave as zero", () => {
    const neg = roiScenario({ ...small.cop, tasksPerMonth: -5 }, 0.35);
    const zero = roiScenario({ ...small.cop, tasksPerMonth: 0 }, 0.35);
    expect(neg).toEqual(zero);
    const nan = roiScenario({ ...small.cop, minutesPerTask: Number.NaN }, 0.35);
    expect(Number.isFinite(nan.netBenefit)).toBe(true);
    expect(Number.isNaN(nan.firstYearRoi)).toBe(false);
    expect(breakEven({ ...small.cop, ratePerHour: Number.NaN })).toBeNull();
  });
});
