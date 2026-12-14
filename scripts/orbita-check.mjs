import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright-core";

const origin = "http://127.0.0.1:3128";
const engine = process.env.BROWSER || "chromium";
const engines = { chromium, firefox, webkit, msedge: chromium };
assert(Object.hasOwn(engines, engine), "BROWSER inválido");
const browser = await engines[engine].launch(
  engine === "msedge" ? { channel: engine } : {},
);
console.log(engine, browser.version());
const probe = await browser.newPage();
const supportsAudio = await probe.evaluate(
  () => !!(window.AudioContext || window.webkitAudioContext),
);
await probe.close();
if (!supportsAudio && engine !== "webkit")
  throw new Error("Web Audio indisponível");
if (!supportsAudio)
  console.warn(
    "SEM WEB AUDIO — somente fallback e preferências neste navegador",
  );
const external = new Set();

const button = (page, name) =>
  page.getByRole("button", { name: new RegExp("^" + name + "$", "i") });
const visible = (locator) => locator.waitFor({ state: "visible" });
const click = (page, name) => button(page, name).click();
const stored = (page) =>
  page.evaluate(() =>
    JSON.parse(localStorage.getItem("orbita.records.v1") || "[]"),
  );
const audio = (page) => page.evaluate(() => window.audioProbe);

async function scenario(width, height, test, fault) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: width <= 768,
    reducedMotion: width <= 390 ? "reduce" : "no-preference",
    locale: "pt-BR",
  });
  const label = [width, height, test.name, fault].filter(Boolean).join(" ");
  page.setDefaultTimeout(12000);
  const issues = [];
  page.on("pageerror", (error) => issues.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" || /hydrat/i.test(message.text()))
      issues.push(message.text());
  });
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (/^https?:$/.test(url.protocol) && url.origin !== origin)
      external.add(url.origin);
  });
  page.on("requestfailed", (request) =>
    issues.push(request.url() + " " + request.failure()?.errorText),
  );
  page.on("response", (response) => {
    if (response.status() >= 400)
      issues.push(response.status() + " " + response.url());
  });

  try {
    await page.addInitScript((fault) => {
      if (fault === "storage") {
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new DOMException("Bloqueado", "SecurityError");
          },
        });
      }
      if (fault === "corrupt") {
        localStorage.setItem("orbita.records.v1", "{");
        localStorage.setItem("orbita.settings.v1", "null");
      }
      if (fault === "audio") {
        Object.defineProperty(window, "AudioContext", { value: undefined });
        Object.defineProperty(window, "webkitAudioContext", {
          value: undefined,
        });
        return;
      }
      // Observa notas reais. A síntese e o roteamento permanecem com o navegador.
      window.audioProbe = { contexts: 0, notes: 0 };
      const NativeContext = window.AudioContext || window.webkitAudioContext;
      if (!NativeContext) return;
      window.AudioContext = class extends NativeContext {
        constructor(...args) {
          super(...args);
          window.audioProbe.contexts++;
        }
        createOscillator() {
          const node = super.createOscillator();
          const start = node.start.bind(node);
          node.start = (...args) => {
            window.audioProbe.notes++;
            return start(...args);
          };
          return node;
        }
      };
    }, fault);
    await page.goto(origin, { waitUntil: "networkidle" });
    await visible(button(page, "Jogar"));
    assert.equal(await page.locator("html").getAttribute("lang"), "pt-BR");
    await test(page, width, fault);
    assert.deepEqual(issues, []);
    console.log("OK", label);
  } catch (error) {
    console.error(
      "Falha",
      label,
      issues,
      await page
        .locator("body")
        .innerText()
        .catch(() => ""),
    );
    throw error;
  } finally {
    await page.close();
  }
}

async function layout(page) {
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "Rolagem horizontal",
  );
}

async function finishGame(page) {
  const replay = button(page, "Jogar novamente");
  for (let i = 0; i < 20 && !(await replay.isVisible()); i++) {
    await page.keyboard.press("Space");
  }
  await visible(replay);
  await layout(page);
}

async function gameplay(page, width) {
  const touch = width <= 768;
  const press = (name) =>
    touch ? button(page, name).tap() : click(page, name);
  const blocks = page.locator(".board .block:not(.ghost)");
  const legend = page.locator(".legend");
  await visible(legend);
  assert.match(await legend.innerText(), /complete linhas/i);
  await layout(page);
  if (process.env.PREVIEW)
    await page.screenshot({ path: process.env.PREVIEW + width + ".png" });
  assert.equal((await audio(page)).contexts, 0);
  if (width <= 390) {
    assert(
      await page.evaluate(() =>
        document
          .getAnimations()
          .every((animation) => animation.effect.getTiming().duration < 10),
      ),
      "Movimento reduzido no menu",
    );
  }
  await press("Recordes");
  await visible(page.getByText(/Hall da Fama/i).first());
  await layout(page);
  await press("Voltar ao menu");
  await press("Jogar");
  await visible(button(page, "Pausar"));
  await layout(page);
  assert.equal(await blocks.count(), 3);
  if (touch) {
    for (const name of ["Girar", "Soltar"]) {
      const control = button(page, name);
      const box = await control.boundingBox();
      assert(box && box.height >= 40 && box.width >= 40, name);
      assert(
        box.y + box.height <= page.viewportSize().height,
        name + " fora da tela",
      );
      await control.tap();
    }
    assert.equal(await page.evaluate(() => scrollY), 0);
  } else {
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Space");
  }
  await page.waitForFunction(
    () => document.querySelectorAll(".board .block:not(.ghost)").length === 6,
  );
  await press("Pausar");
  await visible(button(page, "Continuar"));
  await visible(legend);
  assert.match(await legend.innerText(), /complete linhas/i);
  await layout(page);
  await press("Continuar");
  await visible(button(page, "Pausar"));
  if (!touch) {
    // A segunda peça fica vertical junto à parede direita. Não cabe na horizontal.
    await page.keyboard.press("ArrowUp");
    for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
    const before = await audio(page);
    await page.keyboard.press("ArrowUp");
    assert.deepEqual(await audio(page), before, "Som de rotação bloqueada");
  }
  await finishGame(page);
  assert.deepEqual(await stored(page), []);
  await press("Jogar novamente");
  await visible(button(page, "Pausar"));
  assert.equal(await blocks.count(), 3);
  const probe = await audio(page);
  assert.equal(probe.contexts, supportsAudio ? 1 : 0);
  if (supportsAudio) assert(probe.notes > 0);
}

// Com semente 255, as larguras 2, 3, 2 e 2 completam uma linha (100 pontos).
async function scoreLine(page) {
  await page.evaluate(() => {
    Math.random = () => 255 / 2 ** 32;
  });
  await click(page, "Jogar");
  await visible(button(page, "Pausar"));
  for (const offset of [-3, -1, 2, 4]) {
    for (let i = 0; i < Math.abs(offset); i++) {
      await page.keyboard.press(offset < 0 ? "ArrowLeft" : "ArrowRight");
    }
    if (offset === -3) {
      const before = await audio(page);
      await page.keyboard.press("ArrowLeft");
      assert.deepEqual(await audio(page), before, "Som de movimento bloqueado");
    }
    await page.keyboard.press("Space");
  }
  await page.waitForFunction(
    () => document.querySelectorAll(".board .block:not(.ghost)").length === 3,
  );
  await finishGame(page);
}

async function ranking(page) {
  await scoreLine(page);
  const celebration = page.getByText(/novo recorde!/i).first();
  await visible(celebration);
  assert(
    await page.evaluate(() =>
      document
        .getAnimations()
        .every((animation) => animation.effect.getTiming().duration < 10),
    ),
    "Movimento reduzido na celebração",
  );
  assert.equal((await stored(page)).length, 1);
  await page
    .getByLabel(/apelido/i)
    .and(page.getByRole("textbox"))
    .fill("Solar");
  await click(page, "Salvar apelido");
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("orbita.records.v1"))[0].name === "Solar",
  );
  const first = await stored(page);
  assert.equal(first.length, 1);
  assert.equal(first[0].score, 100);
  assert.equal(first[0].lines, 1);
  assert.equal(first[0].level, 1);
  await click(page, "Ver recordes");
  await visible(page.getByText("Solar", { exact: true }));
  await page.reload({ waitUntil: "networkidle" });
  await click(page, "Recordes");
  await visible(page.getByText("Solar", { exact: true }));
  await click(page, "Voltar ao menu");
  await scoreLine(page);
  assert.equal(await celebration.count(), 0);
  const pair = await stored(page);
  assert.equal(pair.length, 2);
  assert.deepEqual(pair[0], first[0]);
  assert.notEqual(pair[1].id, first[0].id);
  assert.equal(pair[1].name, "Piloto");
  await click(page, "Ver recordes");
  await click(page, "Limpar recordes");
  await visible(button(page, "Confirmar limpeza"));
  await click(page, "Cancelar");
  assert.deepEqual(await stored(page), pair);
  await click(page, "Limpar recordes");
  await click(page, "Confirmar limpeza");
  await page.waitForFunction(() => !localStorage.getItem("orbita.records.v1"));
  await page.reload({ waitUntil: "networkidle" });
  await click(page, "Recordes");
  assert.equal(await page.getByText("Solar", { exact: true }).count(), 0);
  assert.deepEqual(await stored(page), []);
}

async function preferences(page) {
  const option = (name) => page.getByRole("checkbox", { name });
  const effects = option(/Efeitos sonoros/i);
  const music = option(/Música ambiente/i);
  const mute = option(/Silenciar/i);
  const volume = page.getByRole("slider", { name: /Volume geral/i });
  await click(page, "Configurações");
  await layout(page);
  assert(await effects.isChecked());
  assert(!(await music.isChecked()));
  assert(!(await mute.isChecked()));
  assert.equal(await volume.inputValue(), "60");
  await volume.press("ArrowLeft");
  const changed = await volume.inputValue();
  assert(Number(changed) < 60);
  for (const input of [effects, music, mute]) await input.press("Space");
  await page.reload({ waitUntil: "networkidle" });
  await click(page, "Configurações");
  assert(!(await effects.isChecked()));
  assert(await music.isChecked());
  assert(await mute.isChecked());
  assert.equal(await volume.inputValue(), changed);
  await effects.press("Space");
  const muted = await audio(page);
  await click(page, "Voltar ao menu");
  await click(page, "Configurações");
  assert.equal(
    (await audio(page)).notes,
    muted.notes,
    "Silenciar com efeitos ativos",
  );
  await effects.press("Space");
  await mute.press("Space");
  const before = await audio(page);
  await click(page, "Voltar ao menu");
  await click(page, "Jogar");
  if (supportsAudio)
    await page.waitForFunction(
      (count) => window.audioProbe.notes > count,
      before.notes,
    );
  await page.keyboard.press("p");
  await visible(button(page, "Continuar"));
  const paused = await audio(page);
  // Mais de uma batida de música para detectar o timer esquecido na pausa.
  await page.waitForTimeout(600);
  assert.deepEqual(await audio(page), paused, "A música deve parar na pausa");
  await page.reload({ waitUntil: "networkidle" });
  await click(page, "Configurações");
  await music.press("Space");
  const silent = await audio(page);
  await click(page, "Voltar ao menu");
  await click(page, "Jogar");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("p");
  await visible(button(page, "Continuar"));
  assert.equal((await audio(page)).notes, silent.notes, "Efeitos desligados");
  await page.keyboard.press("p");
  await visible(button(page, "Pausar"));
}

async function fallback(page, width, fault) {
  await scoreLine(page);
  await visible(page.getByText(/novo recorde!/i).first());
  if (fault === "storage") {
    await visible(
      page.getByRole("alert").filter({ hasText: /atualizar os recordes/i }),
    );
  } else {
    assert.equal((await stored(page))[0].score, 100);
  }
  await click(page, "Ver recordes");
  await visible(page.getByText("Piloto", { exact: true }));
  await layout(page);
}

try {
  for (const [width, height] of [
    [1920, 1080],
    [1366, 768],
    [768, 1024],
    [390, 844],
    [320, 640],
    [568, 320],
  ]) {
    await scenario(width, height, gameplay);
  }
  await scenario(390, 844, ranking);
  await scenario(320, 640, preferences);
  for (const fault of ["storage", "corrupt", "audio"]) {
    await scenario(1366, 768, fallback, fault);
  }
  assert.deepEqual(
    [...external],
    [],
    "Origens externas detectadas no navegador",
  );
} finally {
  await browser.close();
}
