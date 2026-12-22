"use client";

import { useState, useEffect, useRef, useEffectEvent } from "react";
import { create, transition, delayFor } from "../game.mjs";
import {
  defaults,
  loadSettings,
  saveSettings,
  loadRecords,
  saveRecords,
  finish,
  rename,
} from "../storage.mjs";
import { createAudio } from "./audio.mjs";
import { Menu, Settings, Results, Hall, Logo } from "./screens";
import Playfield from "./playfield";

const keys = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "rotate",
  ArrowDown: "down",
  " ": "drop",
};

import Support from "./support";
import { Install, useInstallation } from "./install";
import { Language, useLocale } from "./i18n";
import { loadLanguage, saveLanguage } from "../language.mjs";

export default function GameClient({ support }) {
  const [locale, setLocale] = useState(null);
  useEffect(() => {
    setLocale(loadLanguage());
  }, []);
  if (!locale)
    return (
      <main>
        <Logo />
      </main>
    );
  return (
    <Language.Provider value={locale}>
      <Game support={support} setLocale={setLocale} />
    </Language.Provider>
  );
}

function Game({ support, setLocale }) {
  const installation = useInstallation();
  const { t, locale } = useLocale();
  const [languageError, setLanguageError] = useState(false);
  useEffect(() => {
    document.documentElement.lang = locale;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t.desc);
  }, [locale, t]);
  function chooseLanguage(value) {
    setLocale(value);
    setLanguageError(!saveLanguage(value));
  }
  const [screen, setScreen] = useState("menu");
  const [game, setGame] = useState(() => create(1));
  const [settings, setSettings] = useState(defaults);
  const [records, setRecords] = useState([]);
  const [result, setResult] = useState(null);
  const [impact, setImpact] = useState(null);
  const [recordError, setRecordError] = useState(false);
  const [settingsError, setSettingsError] = useState(false);
  const audio = useRef(null);
  const main = useRef(null);
  // A referência serializa comandos rápidos antes da próxima renderização.
  const run = useRef(null);
  const best = records[0]?.score ?? 0;
  const inGame = screen === "playing" || screen === "paused";
  const interval = delayFor(game.lines);

  useEffect(() => {
    const saved = loadSettings();
    setSettings(saved);
    setRecords(loadRecords());
    audio.current = createAudio();
    audio.current.configure(saved);
    return () => audio.current.dispose();
  }, []);

  useEffect(() => {
    main.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [screen]);

  function navigate(next, sound = "menu") {
    audio.current.setPlaying(next === "playing");
    audio.current.play(sound);
    setScreen(next);
  }

  function start() {
    const initial = create();
    const id =
      window.crypto?.randomUUID?.() ??
      Date.now() + "-" + Math.random().toString(36).slice(2);
    run.current = { game: initial, id, count: 0 };
    setGame(initial);
    setResult(null);
    setImpact(null);
    navigate("playing", "start");
  }

  function updateRecords(next) {
    setRecords(next);
    setRecordError(!saveRecords(next));
  }

  function configure(patch) {
    const next = { ...settings, ...patch };
    setSettings(next);
    setSettingsError(!saveSettings(next));
    audio.current.configure(next);
    if (!("volume" in patch)) audio.current.play("menu");
  }

  function move(action, automatic = false) {
    const current = run.current;
    if (!current || screen !== "playing" || current.game.over) return;
    const event = transition(current.game, action);
    if (event.game === current.game) return;
    current.game = event.game;
    setGame(event.game);

    const play = (name) => audio.current.play(name);
    if (action === "drop") play("drop");
    if (event.locked.length) {
      setImpact({ ...event, key: ++current.count });
      const count = event.cleared.length;
      play(count > 1 ? "multi" : count === 1 ? "line" : "lock");
      if (event.levelUp) play("level");
    } else if (!automatic) {
      play(action === "rotate" ? "rotate" : "move");
    }

    if (event.game.over) {
      const outcome = finish(records, event.game, current.id, t.pilot);
      setResult({ ...outcome, id: current.id });
      if (outcome.position) updateRecords(outcome.records);
      navigate("over", outcome.isRecord ? "record" : "over");
    }
  }

  const tick = useEffectEvent(() => move("down", true));
  useEffect(() => {
    if (screen !== "playing") return;
    const timer = setInterval(() => tick(), interval);
    function pause() {
      if (!run.current?.game.over) navigate("paused", "pause");
    }
    function onVisibility() {
      if (document.hidden) pause();
    }
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [screen, interval]);

  const onKey = useEffectEvent((event) => {
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLSelectElement
    )
      return;
    const key = event.key;
    if (
      event.target instanceof HTMLButtonElement &&
      (key === " " || key === "Enter")
    ) {
      if (event.repeat) event.preventDefault();
      return;
    }
    if (screen === "playing" && Object.hasOwn(keys, key)) {
      event.preventDefault();
      if (!event.repeat || ![" ", "ArrowUp"].includes(key)) move(keys[key]);
      return;
    }
    if (event.repeat) return;
    if (inGame && ["p", "P", "Enter", "Escape"].includes(key)) {
      if (screen === "playing") navigate("paused", "pause");
      else navigate("playing", "resume");
    } else if (key === "Enter" && (screen === "menu" || screen === "over"))
      start();
  });

  useEffect(() => {
    function keydown(event) {
      if (["Enter", " ", "P", "p", "Escape"].includes(event.key))
        audio.current.unlock();
      onKey(event);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);

  return (
    <main
      tabIndex={-1}
      ref={main}
      className={inGame ? "game" : screen}
      onClickCapture={() => audio.current?.unlock()}
      onPointerDownCapture={() => audio.current?.unlock()}
    >
      <Logo />
      {screen === "menu" && (
        <Menu support={installation.online && support} best={best} start={start}
          navigate={navigate} installed={installation.installed} />
      )}
      {screen === "install" && <Install state={installation} navigate={navigate} />}
      {screen === "support" && support && (
        <Support support={support} navigate={navigate} />
      )}
      {["settings", "pausedSettings"].includes(screen) && (
        <Settings
          settings={settings}
          configure={configure}
          navigate={navigate}
          error={settingsError || languageError}
          chooseLanguage={chooseLanguage}
          fromPause={screen === "pausedSettings"}
        />
      )}
      {screen === "hall" && (
        <Hall
          records={records}
          best={best}
          start={start}
          navigate={navigate}
          clear={() => updateRecords([])}
          click={() => audio.current.play("menu")}
        />
      )}
      {screen === "over" && (
        <Results
          game={game}
          best={best}
          result={result}
          start={start}
          navigate={navigate}
          save={(name) => {
            const next = rename(records, result.id, name, t.pilot);
            updateRecords(next);
            audio.current.play("menu");
            return next.find((entry) => entry.id === result.id)?.name;
          }}
        />
      )}
      {inGame && (
        <Playfield
          game={game}
          best={best}
          paused={screen === "paused"}
          move={move}
          navigate={navigate}
          impact={impact}
          start={start}
          openSettings={() => navigate("pausedSettings")}
        />
      )}
      {recordError && !inGame && <p role="alert">{t.recordError}</p>}
    </main>
  );
}
