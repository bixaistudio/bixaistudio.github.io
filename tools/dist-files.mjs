// Shared by tools/serve-dist.mjs and tests/e2e/fixtures.ts: maps a URL path to a file in dist/.
import { statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(fileURLToPath(new URL("../dist", import.meta.url)));

export const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".woff": "font/woff",
};

export const contentType = (file) => types[extname(file).toLowerCase()] ?? "application/octet-stream";

/** -> { file } | { redirect } | {} (404). Directories need a trailing slash and serve index.html. */
export function resolveFile(urlPath) {
  try {
    const rel = normalize(decodeURIComponent(urlPath)).replace(/^[\/]+/, "");
    const full = join(root, rel);
    if (full !== root && !full.startsWith(root + sep)) return {};
    if (statSync(full).isDirectory()) {
      if (!urlPath.endsWith("/")) return { redirect: urlPath + "/" };
      return statSync(join(full, "index.html")).isFile() ? { file: join(full, "index.html") } : {};
    }
    return { file: full };
  } catch {
    return {};
  }
}
