import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";
import jsQR from "jsqr";
import { PNG } from "pngjs";

const origin = "http://127.0.0.1:3128";
const engine = process.env.BROWSER || "chromium";
const address = process.env.TEST_ADDRESS;
const browser = await { chromium, webkit }[engine].launch();
console.log(engine, browser.version(), address ? "support" : "no support");

const button = (page, name) => page.getByRole("button", { name, exact: true });
const tap = (page, name) => button(page, name).tap();
const visible = (locator) => locator.waitFor({ state: "visible" });
const text = (page, value) =>
  visible(page.getByText(value, { exact: true }).first());
const record = {
  id: "sample",
  name: "Lua Sol",
  score: 12000,
  lines: 120,
  level: 25,
  date: "2025-11-23T12:00:00.000Z",
};

async function layout(page, name) {
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    name,
  );
  if (process.env.PREVIEW)
    await page.screenshot({
      path: process.env.PREVIEW + engine + "-" + name + ".png",
      fullPage: true,
    });
}

async function scenario(locale, width, height, test) {
  const page = await browser.newPage({
    viewport: { width, height },
    locale: locale || "pt-BR",
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
    timezoneId: "UTC",
  });
  const issues = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", (error) => issues.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" || /hydrat/i.test(message.text()))
      issues.push(message.text());
  });
  await page.route(/^https?:/, (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    issues.push(url.origin);
    return route.abort();
  });
  try {
    await page.addInitScript(
      ({ locale, record }) => {
        if (!locale) {
          Object.defineProperty(navigator, "language", { value: "" });
          Object.defineProperty(navigator, "languages", { value: [] });
        }
        Object.defineProperty(navigator, "clipboard", {
          value: {
            writeText: async (value) => {
              window.copied = value;
            },
          },
        });
        if (record && !sessionStorage.seeded) {
          localStorage.setItem("orbita.records.v1", JSON.stringify([record]));
          sessionStorage.seeded = "1";
        }
      },
      { locale, record: test === language ? record : null },
    );
    await page.goto(origin, { waitUntil: "networkidle" });
    const pt = locale === "pt-BR";
    await visible(button(page, pt ? "Jogar" : "Play"));
    assert.equal(
      await page.locator("html").getAttribute("lang"),
      pt ? "pt-BR" : "en",
    );
    await test(page, pt);
    assert.deepEqual(issues, []);
    console.log("OK", test.name, locale || "unknown", width, height);
  } catch (error) {
    console.error(test.name, locale, width, issues);
    throw error;
  } finally {
    await page.close();
  }
}

async function support(page, pt) {
  const open = button(page, pt ? "Apoiar o projeto" : "Support the Project");
  if (!address) {
    assert.equal(await open.count(), 0);
    assert.equal(await page.locator('a[href^="bitcoin:"], img').count(), 0);
    return;
  }
  await open.tap();
  const code = page.locator("code");
  await visible(code);
  assert.equal(await code.innerText(), address);
  assert(
    await code.evaluate((element) => {
      const style = getComputedStyle(element);
      return (style.userSelect || style.webkitUserSelect) !== "none";
    }),
  );
  const uri = "bitcoin:" + address;
  const wallet = page.getByRole("link", {
    name: pt ? "Abrir carteira" : "Open Wallet",
  });
  assert.equal(await wallet.getAttribute("href"), uri);
  const qr = page.locator("img");
  assert((await qr.getAttribute("alt"))?.trim());
  const { data, width, height } = PNG.sync.read(await qr.screenshot());
  assert.equal(jsQR(new Uint8ClampedArray(data), width, height)?.data, uri);
  const body = await page.locator("body").innerText();
  assert.match(body, /Bitcoin On-chain/i);
  assert.match(body, pt ? /taxa/i : /fee/i);
  await layout(page, pt ? "support-pt" : "support-en");
  await page.evaluate(() => {
    window.mockWrite = navigator.clipboard.writeText;
    navigator.clipboard.writeText = async () => {
      throw new Error("Denied");
    };
  });
  await tap(page, pt ? "Copiar endereço" : "Copy Address");
  await visible(
    page.getByText(pt ? /Não foi possível copiar/i : /Couldn’t copy/i),
  );
  assert.equal(await code.innerText(), address);
  await page.evaluate(() => {
    navigator.clipboard.writeText = window.mockWrite;
  });
  await tap(page, pt ? "Copiar endereço" : "Copy Address");
  await text(page, pt ? "Endereço copiado!" : "Address Copied!");
  assert.equal(await page.evaluate(() => window.copied), address);
  await tap(page, pt ? "Voltar ao menu" : "Back to Menu");
}

async function choose(page, name, value) {
  await page.getByRole("combobox", { name }).selectOption(value);
  await page.waitForFunction(
    (value) => document.documentElement.lang === value,
    value,
  );
  assert.equal(
    await page.evaluate(() => localStorage.getItem("orbita.language.v1")),
    value,
  );
}

async function language(page) {
  await tap(page, "Recordes");
  await text(page, "Lua Sol");
  await text(page, "12.000");
  await text(page, "23/11/2025");
  await tap(page, "Voltar ao menu");
  await layout(page, "menu-pt");
  await tap(page, "Jogar");
  await tap(page, "Soltar");
  await tap(page, "Pausar");
  await tap(page, "Configurações");
  await choose(page, "Idioma", "en");
  await tap(page, "Back to Pause");
  await tap(page, "Resume");
  await visible(button(page, "Pause"));
  assert.equal(await page.locator(".board .block:not(.ghost)").count(), 6);
  await page.reload({ waitUntil: "networkidle" });
  await tap(page, "High Scores");
  await text(page, "Lua Sol");
  await text(page, "12,000");
  await text(page, "11/23/2025");
  assert.deepEqual(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("orbita.records.v1")),
    ),
    [record],
  );
  await tap(page, "Back to Menu");
  await tap(page, "Settings");
  await choose(page, "Language", "pt-BR");
  await tap(page, "Voltar ao menu");
  await visible(button(page, "Jogar"));
}

// Só a coluna interessa aqui. A gravidade continua ativa durante o gesto.
const column = (page) =>
  page.evaluate(() => {
    const cells = [...document.querySelectorAll(".board > i")];
    return cells.findIndex((cell) => cell.matches(".block:not(.ghost)")) % 9;
  });

async function hold(page, name) {
  const box = await button(page, name).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
}

async function controls(page) {
  const legend = page.locator(".legend");
  await visible(legend);
  assert.match(await legend.innerText(), /complete lines/i);
  await layout(page, "menu-en");
  await tap(page, "Play");
  await visible(button(page, "Pause"));
  assert(!(await legend.isVisible()));
  assert(!(await page.locator(".instructions").isVisible()));
  await layout(page, "playing-en");
  for (const name of ["Left", "Right", "Rotate", "Down", "Drop"]) {
    const control = button(page, name);
    const box = await control.boundingBox();
    assert(
      box && box.y >= 0 && box.y + box.height <= page.viewportSize().height,
      name,
    );
    assert(
      await control.evaluate((element) => {
        const style = getComputedStyle(element);
        return (
          (style.userSelect || style.webkitUserSelect) === "none" &&
          (style.touchAction === "none" ||
            getComputedStyle(element.closest("nav")).touchAction === "none") &&
          !element.dispatchEvent(
            new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
          )
        );
      }),
      name,
    );
  }
  await tap(page, "Left");
  assert.equal(await column(page), 2);
  await hold(page, "Right");
  assert.equal(await column(page), 3);
  await page.waitForFunction(
    () => {
      const cells = [...document.querySelectorAll(".board > i")];
      return (
        cells.findIndex((cell) => cell.matches(".block:not(.ghost)")) % 9 >= 4
      );
    },
    null,
    { timeout: 750 },
  );
  await page.mouse.up();
  const released = await column(page);
  assert(released >= 4 && released < 7);
  await page.waitForTimeout(400);
  assert.equal(await column(page), released);
  await page.evaluate(() => {
    document.addEventListener(
      "pointerdown",
      (event) => {
        window.activePointer = event.pointerId;
      },
      { once: true, capture: true },
    );
  });
  await hold(page, "Left");
  await button(page, "Left").evaluate((element) =>
    element.dispatchEvent(
      new PointerEvent("pointercancel", {
        bubbles: true,
        pointerId: window.activePointer,
        pointerType: "mouse",
      }),
    ),
  );
  await page.waitForTimeout(450);
  assert.equal(await column(page), released - 1);
  await page.mouse.up();
  await hold(page, "Left");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await visible(button(page, "Resume"));
  await visible(legend);
  assert.match(await legend.innerText(), /complete lines/i);
  await layout(page, "paused-en");
  await page.mouse.up();
  await tap(page, "Resume");
  await page.waitForTimeout(450);
  assert.equal(await column(page), released - 2);
  await hold(page, "Drop");
  await page.waitForTimeout(550);
  await page.mouse.up();
  assert.equal(await page.locator(".board .block:not(.ghost)").count(), 6);
  assert.deepEqual(
    await page.evaluate(() => [
      getSelection().toString(),
      scrollY,
      visualViewport.scale,
    ]),
    ["", 0, 1],
  );
  await tap(page, "Pause");
  for (const accept of [false, true]) {
    page.once("dialog", (dialog) =>
      accept ? dialog.accept() : dialog.dismiss(),
    );
    await tap(page, "Restart");
    await visible(button(page, accept ? "Pause" : "Resume"));
  }
  assert.equal(await page.locator(".board .block:not(.ghost)").count(), 3);
  await tap(page, "Pause");
  await tap(page, "Back to Menu");
  await visible(button(page, "Play"));
}

async function celebration(page) {
  await page.evaluate(() => {
    Math.random = () => 255 / 2 ** 32;
  });
  await tap(page, "Play");
  for (const offset of [-3, -1, 2, 4]) {
    for (let i = 0; i < Math.abs(offset); i++)
      await page.keyboard.press(offset < 0 ? "ArrowLeft" : "ArrowRight");
    await page.keyboard.press("Space");
  }
  const replay = button(page, "Play Again");
  for (let i = 0; i < 20 && !(await replay.isVisible()); i++)
    await page.keyboard.press("Space");
  await visible(replay);
  await text(page, "New High Score!");
  await layout(page, "record-en");
  await page.getByRole("textbox", { name: /nickname/i }).fill("Solar");
  await tap(page, "Save Nickname");
  await tap(page, "View High Scores");
  await text(page, "Solar");
  await text(page, "100");
  await tap(page, "Clear High Scores");
  await visible(button(page, "Confirm Clear"));
  await tap(page, "Cancel");
  await text(page, "Solar");
}

try {
  for (const locale of ["pt-BR", "en-US", "pt-PT", ""]) {
    await scenario(locale, 320, 640, support);
  }
  await scenario("pt-BR", 390, 844, language);
  await scenario("en-US", 390, 844, controls);
  await scenario("en-US", 390, 844, celebration);
} finally {
  await browser.close();
}
