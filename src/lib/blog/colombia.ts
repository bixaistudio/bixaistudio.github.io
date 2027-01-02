/**
 * Data and model behind the charts of "Dynamical systems applied to a real case: the population of Colombia".
 * Source: github.com/etechoptimist/cliodynamics (01-colombia-population). Recomputed and checked on 2027-01-01.
 */
export type Point = [x: number, y: number];

/** World Bank SP.POP.TOTL, 1960 to 2025, in millions. */
export const POPULATION: number[] = [
  15606209, 16095203, 16599029, 17113823, 17637411, 18169050, 18702688, 19235618, 19766796, 20291942, 20811782, 21319096,
  21819563, 22325374, 22833469, 23344644, 23858810, 24393494, 24950337, 25515626, 26104498, 26713267, 27338331, 27988173,
  28642690, 29268470, 29879112, 30499467, 31130524, 31776279, 32440069, 33098372, 33760571, 34441473, 35127410, 35804662,
  36462745, 37121149, 37792165, 38454863, 39089934, 39709262, 40324680, 40937429, 41543171, 42128977, 42691084, 43235374,
  43758808, 44271541, 44777319, 45259614, 45715810, 46151584, 46565429, 46969940, 47437512, 48131078, 49024465, 49907985,
  50629997, 51188173, 51737944, 52321152, 52886363, 53425635,
].map((n) => n / 1e6);
export const FIRST_YEAR = 1960;
export const LAST_YEAR = 2025;
const TODAY = POPULATION[POPULATION.length - 1];

/** Births and deaths, DANE Estadísticas Vitales, final figures 2016 to 2025. */
export const VITAL: [year: number, births: number, deaths: number][] = [
  [2016, 647521, 223078], [2017, 656704, 227624], [2018, 649115, 236932], [2019, 642660, 244355], [2020, 629402, 300853],
  [2021, 616914, 363089], [2022, 573625, 287251], [2023, 515549, 268411], [2024, 453901, 275778], [2025, 441537, 284254],
];
const births = (year: number) => VITAL.find((v) => v[0] === year)![1];

/** DANE: 37,254 (2019) and 66,637 (2020, preliminary) births to mothers from Venezuela; 2023 from the published 5.9% share. */
export const BIRTHS_BY_ORIGIN = ([[2019, 37254], [2020, 66637], [2023, 0.059 * births(2023)]] as const).map(([year, venezuela]) => ({
  year,
  venezuela,
  other: births(year) - venezuela,
}));

/** World Bank SM.POP.NETM for 2025, in millions of people. */
export const MIGRATION = 0.129139;

/** Logistic fits (least squares): all the data, and only the data until 2014. */
export const DIRECT = { x0: 15.7921777, r: 0.0362145997, K: 70.1824588 };
const UNTIL_2014 = { x0: 15.6703431, r: 0.0374668459, K: 67.6518976 };

/** Logistic solution `t` years after starting from `x0`. */
export const logistic = (t: number, x0: number, { r, K } = DIRECT) => K / (1 + ((K - x0) / x0) * Math.exp(-r * t));
/** Speed of the logistic model at population `x`. */
export const logisticRate = (x: number) => DIRECT.r * x * (1 - x / DIRECT.K);

/** dx/dt = a·x − c·x² + m, with the brake c fixed from the first fit. */
const c = DIRECT.r / DIRECT.K;
const natural2025 = (VITAL[VITAL.length - 1][1] - VITAL[VITAL.length - 1][2]) / 1e6 / TODAY;
const scenario = (key: "past" | "migration" | "none", a: number, m: number) => ({ key, a, m, rate: (x: number) => a * x - c * x * x + m });
export type Scenario = ReturnType<typeof scenario>;
export const SCENARIOS: Scenario[] = [
  scenario("past", DIRECT.r, 0),
  scenario("migration", natural2025 + c * TODAY, MIGRATION),
  scenario("none", natural2025 + c * TODAY, 0),
];
export const stableLevel = ({ a, m }: Scenario) => (a + Math.sqrt(a * a + 4 * c * m)) / (2 * c);

/** Yearly path of a scenario from today until `end` (Runge-Kutta, four steps a year). */
export function pathOf({ rate }: Scenario, end: number): Point[] {
  const h = 0.25;
  const out: Point[] = [[LAST_YEAR, TODAY]];
  let x = TODAY;
  for (let year = LAST_YEAR + 1; year <= end; year++) {
    for (let i = 0; i < 4; i++) {
      const k1 = rate(x), k2 = rate(x + (h / 2) * k1), k3 = rate(x + (h / 2) * k2), k4 = rate(x + h * k3);
      x += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    out.push([year, x]);
  }
  return out;
}

const growth = (level: (i: number) => number, from: number): Point[] =>
  Array.from({ length: LAST_YEAR - from + 1 }, (_, k) => {
    const i = from - FIRST_YEAR + k;
    return [from + k, (level(i) / level(i - 1) - 1) * 100];
  });
/** Yearly growth in %, from the data and from the model that only saw data until 2014. */
export const realGrowth = (from: number) => growth((i) => POPULATION[i], from);
export const expectedGrowth = (from: number) => growth((i) => logistic(i, UNTIL_2014.x0, UNTIL_2014), from);
