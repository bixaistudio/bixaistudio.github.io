import type { Point } from "./colombia";

interface PlotOptions {
  w: number;
  h: number;
  x: [number, number];
  y: [number, number];
  pad?: { l: number; r: number; t: number; b: number };
}
const round = (n: number) => Math.round(n * 10) / 10;

/** Linear scales for a small static SVG chart; y grows upwards. */
export function plot({ w, h, x, y, pad = { l: 34, r: 10, t: 12, b: 30 } }: PlotOptions) {
  const sx = (v: number) => round(pad.l + ((v - x[0]) / (x[1] - x[0])) * (w - pad.l - pad.r));
  const sy = (v: number) => round(h - pad.b - ((v - y[0]) / (y[1] - y[0])) * (h - pad.t - pad.b));
  const line = (pts: readonly Point[]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${sx(a)} ${sy(b)}`).join("");
  return { w, h, x, y, pad, sx, sy, line };
}
export type Plot = ReturnType<typeof plot>;
