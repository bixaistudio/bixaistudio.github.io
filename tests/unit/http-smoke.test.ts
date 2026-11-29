import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

// Real-HTTP smoke test of tools/serve-dist.mjs. Needs a build (`npm run test:http` builds first).
// This host has intermittent loopback connect stalls, so requests are retried (max 5 x 5 s).
const PORT = 4510;
const BASE = `http://127.0.0.1:${PORT}`;
let server: ChildProcess;
let attempts: number[] = [];

async function get(path: string): Promise<Response> {
  let last: unknown;
  for (let i = 1; i <= 5; i++) {
    try {
      const res = await fetch(BASE + path, { redirect: "manual", signal: AbortSignal.timeout(5000) });
      attempts.push(i);
      if (i > 1) console.log(`GET ${path} needed ${i} attempts`);
      return res;
    } catch (e) {
      last = e;
    }
  }
  throw last;
}

beforeAll(async () => {
  expect(existsSync(join(process.cwd(), "dist", "index.html")), "run `npm run test:http` (builds first)").toBe(true);
  server = spawn(process.execPath, ["tools/serve-dist.mjs", String(PORT)], { stdio: ["ignore", "pipe", "inherit"] });
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("server did not become ready")), 15000);
    server.stdout!.on("data", (d) => {
      if (String(d).includes("serving dist")) {
        clearTimeout(t);
        resolve();
      }
    });
    server.once("exit", () => reject(new Error("server exited early")));
  });
}, 20000);

afterAll(() => {
  server?.kill();
  if (attempts.length) console.log(`http-smoke: ${attempts.length} requests, ${attempts.filter((a) => a > 1).length} needed retries`);
});

describe("real HTTP over tools/serve-dist.mjs", () => {
  it("/es/ -> 200 text/html", async () => {
    const r = await get("/es/");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toContain("text/html");
  });
  it("/es/servicios (no slash) -> 301 to /es/servicios/ (as GitHub Pages does)", async () => {
    const r = await get("/es/servicios");
    expect(r.status).toBe(301);
    expect(r.headers.get("location")).toBe("/es/servicios/");
  });
  it("/en/use-cases.html legacy stub -> 200 html pointing at /en/use-cases/", async () => {
    const r = await get("/en/use-cases.html");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toContain("text/html");
    expect(await r.text()).toContain("/en/use-cases/");
  });
  it("/nope -> 404", async () => {
    expect((await get("/nope")).status).toBe(404);
  });
  it("/sitemap-index.xml -> 200 xml", async () => {
    const r = await get("/sitemap-index.xml");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toContain("xml");
  });
  it("/robots.txt -> 200 text/plain", async () => {
    const r = await get("/robots.txt");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toContain("text/plain");
  });
});
