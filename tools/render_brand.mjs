// filename: tools/render_brand.mjs
// Renders the PNG brand assets from the SVGs written by tools/generate_brand.py:
//   public/img/favicon-32.png, favicon-192.png, apple-touch-icon.png, logo.png (512, Organization JSON-LD),
//   og-default.png (1200x630 social sharing image).
//
//   python tools/generate_brand.py && node tools/render_brand.mjs
//
// Uses the Playwright Chromium already installed for the e2e tests (npx playwright install chromium).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const IMG = join(ROOT, "public", "img");
const read = (name) => readFileSync(join(IMG, name), "utf8");

const favicon = read("favicon.svg");
const faviconSquare = favicon.replace('rx="32"', 'rx="0"'); // iOS rounds the corners itself
const stacked = read("logo-stacked-dark.svg");

const page = (inner, w, h, bg = "transparent") =>
  `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:${bg}}svg{display:block}</style>${inner}`;

const jobs = [
  { out: "favicon-32.png", w: 32, h: 32, html: page(favicon.replace("<svg ", '<svg width="32" height="32" '), 32, 32), transparent: true },
  { out: "favicon-192.png", w: 192, h: 192, html: page(favicon.replace("<svg ", '<svg width="192" height="192" '), 192, 192), transparent: true },
  { out: "apple-touch-icon.png", w: 180, h: 180, html: page(faviconSquare.replace("<svg ", '<svg width="180" height="180" '), 180, 180, "#0b132b") },
  { out: "logo.png", w: 512, h: 512, html: page(favicon.replace("<svg ", '<svg width="512" height="512" '), 512, 512), transparent: true },
  {
    out: "og-default.png",
    w: 1200,
    h: 630,
    html: page(
      `<div style="width:1200px;height:630px;display:grid;place-items:center;background:#0b132b;position:relative">` +
        stacked.replace("<svg ", '<svg height="480" ') +
        `<div style="position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(90deg,#00b4d8,#00d2ff,#00f5a0)"></div></div>`,
      1200,
      630,
      "#0b132b",
    ),
  },
];

const browser = await chromium.launch();
for (const j of jobs) {
  const p = await browser.newPage({ viewport: { width: j.w, height: j.h } });
  await p.setContent(j.html);
  await p.screenshot({ path: join(IMG, j.out), omitBackground: !!j.transparent });
  await p.close();
  console.log("wrote", j.out, `${j.w}x${j.h}`);
}
await browser.close();
