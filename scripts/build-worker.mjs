import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

// Inclui só o jogo e recursos locais. A imagem de compartilhamento fica fora.
const paths = readdirSync("out", {recursive:true, withFileTypes:true})
  .filter(file => file.isFile())
  .map(file => (file.parentPath + "/" + file.name).replaceAll("\\", "/").slice(3))
  .filter(path => /^\/_next\/static\/.*\.(js|css|woff2)$/.test(path) ||
    /^\/[^/]+\.(webmanifest|svg|png)$/.test(path) && path !== "/share.png")
  .sort();
const source = readFileSync("scripts/worker.js", "utf8");
const hash = createHash("sha256").update(source);
for (const path of ["/index.html", ...paths]) {
  hash.update(path).update(readFileSync("out" + path));
}
writeFileSync("out/sw.js", source
  .replace("__VERSION__", hash.digest("hex").slice(0, 20))
  .replace("/* ASSETS */", JSON.stringify(paths)));
