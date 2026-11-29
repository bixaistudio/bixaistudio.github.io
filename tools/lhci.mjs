// Runs Lighthouse CI against dist/ using Playwright's Chromium (no system Chrome needed).
// `collect` is retried: Lighthouse talks to Chrome over a loopback debug port, and on some
// Windows hosts loopback connects stall intermittently (ETIMEDOUT) - an infrastructure failure,
// not a score failure. `assert` is never retried.
import { chromium } from "@playwright/test";
import { spawnSync } from "node:child_process";

process.env.CHROME_PATH ??= chromium.executablePath();
const lhci = (...args) => spawnSync("npx", ["lhci", ...args, "--config=lighthouserc.json"], { stdio: "inherit", shell: true }).status ?? 1;

let collected = false;
for (let attempt = 1; attempt <= 4 && !collected; attempt++) {
  if (attempt > 1) console.log(`lhci collect failed, retrying (${attempt}/4)`);
  collected = lhci("collect") === 0;
}
if (!collected) process.exit(1);
process.exit(lhci("assert"));
