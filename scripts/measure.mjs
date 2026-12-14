import { chromium } from "playwright-core";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const files = readdirSync("out", {
  recursive: true,
  withFileTypes: true,
}).filter((f) => f.isFile());
console.log(
  "out",
  files.length,
  files.reduce(
    (total, f) => total + statSync(join(f.parentPath, f.name)).size,
    0,
  ),
);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    locale: "pt-BR",
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  const client = await page.context().newCDPSession(page);
  await client.send("Network.enable");
  const origin = "http://127.0.0.1:3128";
  const urls = new Map();
  const cached = new Set();
  const external = new Set();
  let bytes = 0;
  client.on("Network.requestWillBeSent", ({ requestId, request }) => {
    urls.set(requestId, request.url);
    if (new URL(request.url).origin !== origin)
      external.add(new URL(request.url).origin);
  });
  client.on("Network.requestServedFromCache", ({ requestId }) =>
    cached.add(requestId),
  );
  client.on("Network.responseReceived", ({ requestId, response }) => {
    if (response.fromDiskCache) cached.add(requestId);
  });
  client.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => {
    if (!cached.has(requestId)) bytes += encodedDataLength;
  });
  function report(stage) {
    console.log({
      stage,
      bytes,
      resources: urls.size,
      requests: [...urls.keys()].filter((id) => !cached.has(id)).length,
      external: [...external],
    });
    urls.clear();
    cached.clear();
    external.clear();
    bytes = 0;
  }
  await page.goto(origin, { waitUntil: "networkidle" });
  report("cold");
  await page.reload({ waitUntil: "networkidle" });
  report("reload");
  await page.getByRole("button", { name: "Jogar", exact: true }).click();
  for (let i = 0; i < 20; i++) {
    if (await page.getByRole("button", { name: "Jogar novamente" }).count())
      break;
    await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
    await page.keyboard.press("Space");
    await page.waitForTimeout(350);
  }
  await page.getByRole("button", { name: "Jogar novamente" }).waitFor();
  report("game");
} finally {
  await browser.close();
}
