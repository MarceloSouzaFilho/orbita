import { levelFor } from "./game.mjs";

const recordsKey = "orbita.records.v1";
const settingsKey = "orbita.settings.v1";
const limit = 10;

export const defaults = Object.freeze({
  effects: true,
  music: false,
  volume: 60,
  muted: false,
});

function read(key) {
  try {
    const text = globalThis.localStorage.getItem(key);
    // Dez partidas e quatro preferências cabem com folga neste limite.
    return text && text.length <= 16384 ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    if (value === null) globalThis.localStorage.removeItem(key);
    else globalThis.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function settingsFor(value) {
  const settings = { ...defaults };
  for (const key of ["effects", "music", "muted"]) {
    if (typeof value?.[key] === "boolean") settings[key] = value[key];
  }
  const volume = value?.volume;
  if (Number.isFinite(volume) && volume >= 0 && volume <= 100) {
    settings.volume = volume;
  }
  return settings;
}

export function loadSettings() {
  return settingsFor(read(settingsKey));
}

export function saveSettings(settings) {
  return write(settingsKey, settingsFor(settings));
}

function nickname(name, fallback = "Piloto") {
  const text = typeof name === "string" ? name : "";
  const clean = text.normalize("NFC").replace(/[\p{Cc}\p{Bidi_Control}]/gu, "");
  return Array.from(clean.trim()).slice(0, 16).join("").trim() || fallback;
}

function validId(id) {
  return typeof id === "string" && /^[a-zA-Z0-9_.:-]{1,128}$/.test(id);
}

function validResult({ score, lines }) {
  return (
    Number.isSafeInteger(score) &&
    score > 0 &&
    Number.isSafeInteger(lines) &&
    lines > 0
  );
}

function rank(records) {
  if (!Array.isArray(records)) return [];
  const unique = new Map();
  for (const record of records) {
    if (!record || !validId(record.id) || !validResult(record)) continue;
    const { id, name, score, lines, level, date } = record;
    if (
      unique.has(id) ||
      level !== levelFor(lines) ||
      typeof date !== "string" ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString() !== date
    )
      continue;
    unique.set(id, { id, name: nickname(name), score, lines, level, date });
  }
  // Se até o milissegundo coincidir, a ordenação estável mantém a inserção.
  return [...unique.values()]
    .sort(
      (a, b) => b.score - a.score || Date.parse(a.date) - Date.parse(b.date),
    )
    .slice(0, limit);
}

export function loadRecords() {
  return rank(read(recordsKey));
}

export function saveRecords(records) {
  if (!Array.isArray(records)) return false;
  if (records.length === 0) return write(recordsKey, null);
  const ranked = rank(records);
  return ranked.length > 0 && write(recordsKey, ranked);
}

export function finish(records, game, id, fallback) {
  const current = rank(records);
  const previousBest = current[0]?.score ?? 0;
  if (
    !game?.over ||
    !validResult(game) ||
    !validId(id) ||
    current.some((entry) => entry.id === id)
  ) {
    return { records: current, position: null, previousBest, isRecord: false };
  }
  const result = {
    id,
    name: nickname("", fallback),
    score: game.score,
    lines: game.lines,
    level: levelFor(game.lines),
    date: new Date().toISOString(),
  };
  const ranked = rank([...current, result]);
  return {
    records: ranked,
    position: ranked.findIndex((entry) => entry.id === id) + 1 || null,
    previousBest,
    isRecord: result.score > previousBest,
  };
}

export function rename(records, id, name, fallback) {
  return records.map((entry) =>
    entry.id === id ? { ...entry, name: nickname(name, fallback) } : entry,
  );
}
