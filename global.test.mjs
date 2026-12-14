import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bech32 } from "@scure/base";
import { detectLanguage } from "./language.mjs";
import { configuredSupport } from "./support.mjs";
import { finish, rename } from "./storage.mjs";

test("first language only, persisted choice and fallback", () => {
  assert.equal(detectLanguage({ languages: ["pt-br", "en"] }), "pt-BR");
  for (const tag of ["pt-PT", "pt", "fr", "en-US", ""])
    assert.equal(detectLanguage({ languages: [tag, "pt-BR"] }), "en");
  assert.equal(detectLanguage({ language: "pt-BR" }, "invalid"), "pt-BR");
  assert.equal(detectLanguage({ language: "pt-BR" }, "en"), "en");
  assert.equal(detectLanguage(undefined), "en");
  assert.equal(detectLanguage({ language: "en" }, "pt-BR"), "pt-BR");
});

test("translations have matching keys and nonempty labels", () => {
  const read = (name) =>
    JSON.parse(
      readFileSync(new URL("./locales/" + name + ".json", import.meta.url)),
    );
  const play = read("play");
  for (const [pt, en] of [
    [read("pt-BR"), read("en")],
    [play["pt-BR"], play.en],
  ]) {
    assert.deepEqual(Object.keys(en).sort(), Object.keys(pt).sort());
    assert.ok(
      [...Object.values(pt), ...Object.values(en)].every((s) => s.trim()),
    );
  }
});

test("anonymous scores use the selected language at completion, never rename older entries", () => {
  const game = { score: 100, lines: 1, over: true };
  const one = finish([], game, "first");
  const two = finish(one.records, game, "second", "Pilot");
  assert.deepEqual(
    rename(two.records, "second", " ", "Pilot").map((r) => r.name),
    ["Piloto", "Pilot"],
  );
});

test("no Bitcoin support on CI or hosted previews, explicit approval in production", () => {
  const address = bech32.encode("bc", [
    0,
    ...bech32.toWords(new Uint8Array(20).fill(47)),
  ]);
  const settings = { NEXT_PUBLIC_BITCOIN_ADDRESS: address };
  assert.equal(configuredSupport(settings).address, address);
  for (const value of [undefined, "", "bad", " bitcoin:", "\n"])
    assert.equal(
      configuredSupport({ NEXT_PUBLIC_BITCOIN_ADDRESS: value }),
      null,
    );
  for (const env of [
    { CI: "1" },
    { VERCEL: "1" },
    { VERCEL_ENV: "development" },
    { VERCEL_ENV: "production" },
    { VERCEL_ENV: "preview", BITCOIN_SUPPORT_APPROVED: "true" },
  ])
    assert.equal(configuredSupport({ ...settings, ...env }), null);
  assert.equal(
    configuredSupport({
      ...settings,
      VERCEL_ENV: "production",
      BITCOIN_SUPPORT_APPROVED: "true",
    }).uri,
    "bitcoin:" + address,
  );
});
