import assert from "node:assert/strict";
import test from "node:test";
import {
  defaults,
  finish,
  loadRecords,
  loadSettings,
  rename,
  saveRecords,
  saveSettings,
} from "./storage.mjs";

const game = { over: true, score: 100, lines: 1 };
const record = {
  id: "first",
  name: "Lua",
  score: 100,
  lines: 1,
  level: 1,
  date: "2024-01-01T00:00:00.000Z",
};
const recordsKey = "orbita.records.v1";
const settingsKey = "orbita.settings.v1";

function installStorage(t, descriptor) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    ...descriptor,
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });
}

function memory(t) {
  const items = new Map();
  installStorage(t, {
    value: {
      getItem: (key) => items.get(key) ?? null,
      setItem: (key, text) => items.set(key, text),
      removeItem: (key) => items.delete(key),
    },
  });
  return items;
}

test("only completed positive games can enter and celebrate once", () => {
  const first = finish([], game, "first");
  assert.equal(first.isRecord, true);
  assert.equal(first.previousBest, 0);
  assert.equal(first.position, 1);
  assert.equal(first.records[0].name, "Piloto");
  assert.equal(first.records[0].level, 1);
  assert(Number.isFinite(Date.parse(first.records[0].date)));
  for (const [result, id] of [
    [game, "first"],
    [{ ...game, score: 0 }, "zero"],
    [{ ...game, score: 200, over: false }, "playing"],
    [{ ...game, score: Number.MAX_SAFE_INTEGER + 1 }, "overflow"],
    [game, ""],
  ]) {
    const skipped = finish(first.records, result, id);
    assert.equal(skipped.isRecord, false);
    assert.equal(skipped.position, null);
    assert.deepEqual(skipped.records, first.records);
  }
});

test("a tie keeps the earlier game ahead and a higher score beats the previous best", () => {
  const equal = finish([record], game, "second");
  assert.equal(equal.isRecord, false);
  assert.equal(equal.position, 2);
  assert.equal(equal.previousBest, 100);
  const better = finish(
    equal.records,
    { ...game, score: 500, lines: 5 },
    "new",
  );
  assert.equal(better.isRecord, true);
  assert.equal(better.previousBest, 100);
  assert.equal(better.position, 1);
  assert.equal(better.records[0].level, 2);
  assert.deepEqual(
    better.records.map((item) => item.id),
    ["new", "first", "second"],
  );
});

test("top ten excludes the eleventh score, including ties on the cutoff", () => {
  let records = [];
  for (let lines = 1; lines <= 11; lines++) {
    const result = finish(
      records,
      { ...game, score: 100 * lines, lines },
      String(lines),
    );
    records = result.records;
  }
  assert.deepEqual(
    records.map((item) => item.score),
    [1100, 1000, 900, 800, 700, 600, 500, 400, 300, 200],
  );
  for (const score of [100, 200]) {
    const result = finish(
      records,
      { ...game, score, lines: score / 100 },
      "last",
    );
    assert.equal(result.position, null);
    assert.deepEqual(result.records, records);
  }
});

test("renaming updates only the chosen entry without changing its rank or time", () => {
  const initial = [record, { ...record, id: "other" }];
  const named = rename(initial, "first", "  A\u202e\u0000stro  ");
  assert.deepEqual(named[0], { ...record, name: "Astro" });
  assert.equal(named[1], initial[1]);
  assert.equal(record.name, "Lua");
  assert.equal(rename(named, "first", "  ")[0].name, "Piloto");
  assert.equal(
    rename(named, "first", "🚀".repeat(20))[0].name,
    "🚀".repeat(16),
  );
});

test("preferences persist independently when the ranking is cleared", (t) => {
  const items = memory(t);
  items.set("other", "untouched");
  assert.deepEqual(loadRecords(), []);
  assert.deepEqual(loadSettings(), defaults);
  const preferences = { effects: false, music: true, volume: 0, muted: true };
  assert.equal(saveSettings(preferences), true);
  assert.equal(saveRecords([record]), true);
  assert.deepEqual(loadRecords(), [record]);
  assert.equal(saveRecords([]), true);
  assert.equal(items.has(recordsKey), false);
  assert.deepEqual(loadSettings(), preferences);
  assert.equal(items.get("other"), "untouched");
});

test("invalid and oversized payloads fall back safely while valid rows survive", (t) => {
  const items = memory(t);
  for (const raw of ["{", "null", "42", "{}", "[]", "x".repeat(17000)]) {
    items.set(recordsKey, raw);
    items.set(settingsKey, raw);
    assert.deepEqual(loadRecords(), []);
    assert.deepEqual(loadSettings(), defaults);
  }
  items.set(
    recordsKey,
    JSON.stringify([
      null,
      { ...record, date: "invalid" },
      { ...record, score: "123" },
      { ...record, lines: -1 },
      { ...record, level: 4 },
      { ...record, score: 0 },
      { ...record, id: "later", date: "2025-01-01T00:00:00.000Z" },
      { ...record, extra: "unused" },
      record,
    ]),
  );
  const records = loadRecords();
  assert.deepEqual(
    records.map((item) => item.id),
    ["first", "later"],
  );
  assert.deepEqual(records[0], record);
  items.set(
    settingsKey,
    JSON.stringify({
      effects: "false",
      volume: 120,
      music: true,
      muted: 1,
      extra: true,
    }),
  );
  assert.deepEqual(loadSettings(), { ...defaults, music: true });
});

test("blocked storage and quota exceptions never interrupt a game", (t) => {
  const reject = () => {
    throw new Error("denied");
  };
  installStorage(t, { get: reject });
  assert.deepEqual(loadSettings(), defaults);
  assert.deepEqual(loadRecords(), []);
  const first = finish(loadRecords(), game, "first");
  assert.equal(first.position, 1);
  assert.equal(saveRecords(first.records), false);
  assert.equal(saveSettings(defaults), false);
  Object.defineProperty(globalThis, "localStorage", {
    value: { setItem: reject, removeItem: reject },
  });
  assert.equal(saveRecords(first.records), false);
  assert.equal(saveRecords([]), false);
  assert.equal(saveSettings(defaults), false);
});
