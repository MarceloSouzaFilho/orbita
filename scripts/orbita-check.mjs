import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "msedge" });
try {
  for (const [width, height] of [[1366, 768], [390, 844], [320, 640]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("http://127.0.0.1:3128");
    const button = (name) => page.getByRole("button", { name, exact: true });
    await page.waitForLoadState("networkidle");
    if (process.env.PREVIEW) {
      await page.screenshot({ path: process.env.PREVIEW + width + ".png" });
    }
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    await button("Jogar").click();
    await button("Ⅱ Pausar").waitFor({ timeout: 4000 });
    const cells = () => page.locator(".board .block:not(.ghost)").count();
    assert.equal(await cells(), 3);
    if (width < 680) {
      await button("Girar").click();
      await button("Soltar").click();
    } else {
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("Space");
    }
    await page.waitForFunction(() =>
      document.querySelectorAll(".board .block:not(.ghost)").length === 6);
    await button("Ⅱ Pausar").click();
    await button("Continuar").click();
    for (let i = 0; i < 20 && !(await button("Jogar de novo").count()); i++) {
      await page.keyboard.press("Space");
    }
    await button("Jogar de novo").click({ timeout: 3000 });
    assert.equal(await cells(), 3);
    assert.deepEqual(errors, []);
    console.log(width, "OK");
    await page.close();
  }
} finally {
  await browser.close();
}
