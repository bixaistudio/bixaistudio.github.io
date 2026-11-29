import { defineConfig } from "@playwright/test";

// Flakiness: page.goto intermittently failed with net::ERR_CONNECTION_TIMED_OUT under parallel
// workers (never with --workers=1). Not the server: a bare Node script opening sequential
// loopback connections (no browser) also fails ~4 of 1400 in bursts, on `astro preview`,
// our server and python's http.server, on 127.0.0.1, ::1 and the LAN address alike, with
// any listen backlog. It is a host-level loopback stall, so tests/e2e/fixtures.ts serves
// dist/ through route() and the suite no longer depends on loopback TCP. webServer still
// builds the site (and serves it with tools/serve-dist.mjs for manual and Lighthouse use).
//
// 127.0.0.1 everywhere: on Windows "localhost" can resolve to ::1 first, and the
// static server binds IPv4 only, which made some page.goto calls stall until timeout.
const BASE = "http://127.0.0.1:4321";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  expect: { timeout: 7_000 },
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: BASE, navigationTimeout: 20_000, trace: "retain-on-failure" },
  webServer: {
    command: "npm run build && node tools/serve-dist.mjs 4321",
    url: BASE,
    reuseExistingServer: false,
    timeout: 240_000,
  },
});
