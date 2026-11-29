// Minimal static server over dist/ for Lighthouse CI and manual checks.
// Usage: node tools/serve-dist.mjs [port]   (binds 127.0.0.1 only)
import http from "node:http";
import { createReadStream } from "node:fs";
import { contentType, resolveFile } from "./dist-files.mjs";

const port = Number(process.argv[2] ?? process.env.PORT ?? 4321);

const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://127.0.0.1");
  const r = resolveFile(pathname);
  if (r.redirect) return void res.writeHead(301, { Location: r.redirect }).end();
  if (!r.file) return void res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
  res.writeHead(200, { "Content-Type": contentType(r.file), "Cache-Control": "no-store" });
  if (req.method === "HEAD") return void res.end();
  createReadStream(r.file).on("error", () => res.destroy()).pipe(res);
});

server.keepAliveTimeout = 30_000;
server.listen({ port, host: "127.0.0.1", backlog: 1024 }, () => console.log(`serving dist/ on http://127.0.0.1:${port}`));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => server.close(() => process.exit(0)));
