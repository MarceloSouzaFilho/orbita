"use client";

import { useState, useEffect, useRef } from "react";
import { create, step, landing } from "../game.mjs";

const demo = ["000000044", "220003004", "122033544", "112633555", "666611220"];
const controls = [
  ["left", "←", "Esquerda"],
  ["right", "→", "Direita"],
  ["rotate", "↑", "Girar"],
  ["down", "↓", "Descer"],
  ["drop", "⤓", "Soltar"],
];
const keys = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "rotate",
  ArrowDown: "down",
  " ": "drop",
};
const labels = {
  ready: "Jogar",
  paused: "Continuar",
  over: "Jogar de novo",
  playing: "Pausar",
};

function Block({ color, ghost }) {
  return (
    <i className={color ? "block c" + color + (ghost ? " ghost" : "") : ""} />
  );
}

function Board({ game, mode }) {
  const rows = game.board.map((row) => row.slice());
  const { active } = game;
  if (mode === "ready") {
    demo.forEach((row, i) => (rows[11 + i] = Array.from(row, Number)));
  }
  if (!game.over) {
    for (const [x, y] of active.cells) {
      if (mode === "playing")
        rows[landing(game) + y][active.x + x] = -active.color;
    }
    for (const [x, y] of active.cells) {
      rows[(mode === "ready" ? 3 : active.y) + y][active.x + x] = active.color;
    }
  }
  return rows
    .flat()
    .map((v, i) => <Block key={i} color={Math.abs(v)} ghost={v < 0} />);
}

function Preview({ piece }) {
  const width = 1 + Math.max(...piece.cells.map(([x]) => x));
  return (
    <div className="preview" aria-hidden="true">
      <div style={{ gridTemplateColumns: "repeat(" + width + ",var(--mini))" }}>
        {piece.cells.map(([x, y], i) => (
          <span key={i} style={{ gridArea: y + 1 + " / " + (x + 1) }}>
            <Block color={piece.color} />
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  const [game, setGame] = useState(() => create(1));
  const [status, setStatus] = useState("ready");
  const mode = game.over ? "over" : status;
  const level = 1 + Math.floor(game.lines / 5);
  const primary = useRef(null);

  function toggle() {
    if (mode === "ready" || mode === "over") setGame(create());
    setStatus(mode === "playing" ? "paused" : "playing");
    primary.current?.blur();
  }

  function move(action) {
    setGame((previous) => step(previous, action));
  }

  useEffect(() => {
    if (mode !== "playing") return;
    const timer = setInterval(
      () => move("down"),
      Math.max(140, 850 - 75 * (level - 1)),
    );
    function pause() {
      setStatus("paused");
    }
    window.addEventListener("blur", pause);
    return () => {
      clearInterval(timer);
      window.removeEventListener("blur", pause);
    };
  }, [mode, level]);

  useEffect(() => {
    function keydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key;
      if (key === " " && event.target instanceof HTMLButtonElement) return;
      if (
        key.toLowerCase() === "p" ||
        (key === "Enter" && !(event.target instanceof HTMLButtonElement))
      ) {
        if (!event.repeat) toggle();
      } else if (mode === "playing" && Object.hasOwn(keys, key)) {
        event.preventDefault();
        if (!event.repeat || key !== " ") move(keys[key]);
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [mode]);

  return (
    <main>
      <h1>
        <span aria-hidden="true">✦</span>ÓRBITA<span aria-hidden="true">✦</span>
      </h1>
      <div className="console">
        <section className="board" aria-label="Tabuleiro de 9 por 16">
          <Board game={game} mode={mode} />
          {mode !== "playing" && (
            <div className="overlay">
              {mode !== "ready" && (
                <strong role="status">
                  {game.over ? "Fim de jogo" : "Pausa"}
                </strong>
              )}
              <button ref={primary} className="play" onClick={toggle}>
                <span aria-hidden="true">▶ </span>
                {labels[mode]}
              </button>
            </div>
          )}
        </section>
        <aside>
          <section className="panel stats" aria-live="polite">
            <div>
              Pontos<b>{String(game.score).padStart(6, "0")}</b>
            </div>
            <div>
              Linhas<b>{game.lines}</b>
            </div>
            <div>
              Nível<b>{level}</b>
            </div>
          </section>
          <section className="panel next">
            Próxima
            <Preview piece={game.next} />
          </section>
          <section className="panel guide">
            <header>Controles</header>
            <div>
              <span>
                <kbd>←</kbd> <kbd>→</kbd>
              </span>
              Mover
            </div>
            <div>
              <kbd>↑</kbd>Girar
            </div>
            <div>
              <kbd>↓</kbd>Descer
            </div>
            <div>
              <kbd>Espaço</kbd>Soltar
            </div>
            <div>
              <kbd>P</kbd>Pausar
            </div>
          </section>
          {mode === "playing" && (
            <button className="pause" onClick={toggle}>
              Ⅱ Pausar
            </button>
          )}
        </aside>
      </div>
      <nav aria-label="Comandos de jogo">
        {controls.map(([action, icon, name]) => (
          <button
            key={action}
            disabled={mode !== "playing"}
            aria-label={name}
            onClick={() => move(action)}
          >
            {icon}
          </button>
        ))}
      </nav>
      <p>
        Complete linhas para marcar pontos. A cada 5 linhas, a velocidade
        aumenta.
      </p>
    </main>
  );
}
