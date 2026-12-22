import { createServer } from "node:http";
import { readdirSync, readFileSync } from "node:fs";
import { join, extname, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import config from "../vercel.json" with { type: "json" };

const root = fileURLToPath(new URL("../out/", import.meta.url));
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
};
const files = new Map();
for (const file of readdirSync(root, {
  recursive: true,
  withFileTypes: true,
})) {
  if (!file.isFile()) continue;
  const path = join(file.parentPath, file.name);
  const key = "/" + path.slice(root.length).split(sep).join("/");
  const data = readFileSync(path);
  files.set(key, {
    data,
    compressed:
      data.length > 512 && !key.endsWith(".png") ? gzipSync(data) : null,
  });
}
if (!files.has("/index.html"))
  throw new Error("Execute npm run build antes de iniciar.");
export function serve() {
  return createServer((req, res) => {
    const path = req.url.split("?")[0];
    const key = path === "/" ? "/index.html" : path;
    const file = files.get(key);
    if (!file || !["GET", "HEAD"].includes(req.method)) {
      res.writeHead(404).end();
      return;
    }
    for (const { key, value } of config.headers[0].headers)
      res.setHeader(key, value);
    res.setHeader(
      "Content-Type",
      types[extname(key)] || "application/octet-stream",
    );
    res.setHeader(
      "Cache-Control",
      key.startsWith("/_next/static/")
        ? "public,max-age=31536000,immutable"
        : "no-cache",
    );
    res.setHeader("Vary", "Accept-Encoding");
    const gzip =
      file.compressed && /\bgzip\b/.test(req.headers["accept-encoding"]);
    if (gzip) res.setHeader("Content-Encoding", "gzip");
    const data = gzip ? file.compressed : file.data;
    res.setHeader("Content-Length", data.length);
    res.end(data);
  }).listen(3128, "127.0.0.1", () =>
    console.log("Órbita em http://127.0.0.1:3128"),
  );
}
if (process.argv[1] === fileURLToPath(import.meta.url)) serve();
