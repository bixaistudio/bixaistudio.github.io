import { readFileSync } from "node:fs";
import { test as base, expect } from "@playwright/test";
import { contentType, resolveFile } from "../../tools/dist-files.mjs";

/**
 * Same `test` as Playwright's, but pages are fulfilled straight from dist/ instead of over a
 * socket. On the Windows dev machine, loopback TCP connects stall intermittently for 1-20 s
 * (reproduced with a bare Node script and no browser, on any server and any interface), which
 * showed up as net::ERR_CONNECTION_TIMED_OUT. Serving through route() removes the network from
 * the test path; the content, URL resolution and redirects are the same as tools/serve-dist.mjs.
 */
export const test = base.extend({
  context: async ({ context, baseURL }, use) => {
    const origin = new URL(baseURL!).origin;
    await context.route(`${origin}/**`, (route) => {
      const { pathname } = new URL(route.request().url());
      const r = resolveFile(pathname);
      if (r.redirect) return route.fulfill({ status: 301, headers: { location: r.redirect } });
      if (!r.file) return route.fulfill({ status: 404, contentType: "text/plain", body: "Not found" });
      return route.fulfill({ status: 200, contentType: contentType(r.file), body: readFileSync(r.file) });
    });
    await use(context);
  },
});
export { expect };
