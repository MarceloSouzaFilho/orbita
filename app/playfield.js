import { landing, levelFor } from "../game.mjs";

const controls = [
  ["left", "←", "Esquerda"],
  ["right", "→", "Direita"],
  ["rotate", "↑", "Girar"],
  ["down", "↓", "Descer"],
  ["drop", "⤓", "Soltar"],
];

function Block({ color, ghost }) {
  return (
    <i className={color ? "block c" + color + (ghost ? " ghost" : "") : ""} />
  );
}

function Board({ game }) {
  const rows = game.board.map((row) => row.slice());
  const { active } = game;
  const target = landing(game);
  for (const [x, y] of active.cells) {
    rows[target + y][active.x + x] = -active.color;
  }
  for (const [x, y] of active.cells) {
    rows[active.y + y][active.x + x] = active.color;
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

function Impact({ impact, level }) {
  const { locked, cleared, levelUp } = impact;
  return (
    <div className={cleared.length > 1 ? "impact multiple" : "impact"}>
      {locked.map(([x, y]) => (
        <span
          className="glint"
          key={x + "-" + y}
          style={{ gridArea: y + 1 + " / " + (x + 1) }}
        />
      ))}
      {cleared.map((y) => (
        <div
          key={y}
          className="sweep"
          style={{ gridArea: y + 1 + " / 1 / span 1 / -1" }}
        >
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} style={{ "--spin": (i % 2 ? 1 : -1) * 70 + "deg" }} />
          ))}
        </div>
      ))}
      {!!cleared.length && (
        <div className="award" role="status">
          {cleared.length === 1
            ? "Linha completa!"
            : cleared.length + " linhas!"}
          {levelUp && <strong>Nível {level}</strong>}
        </div>
      )}
    </div>
  );
}

export default function Playfield({
  game,
  paused,
  move,
  navigate,
  impact,
  best,
}) {
  const level = levelFor(game.lines);
  return (
    <>
      <div className="console">
        <section className="board" aria-label="Tabuleiro de 9 por 16">
          <Board game={game} />
          {impact && <Impact key={impact.key} impact={impact} level={level} />}
          {paused && (
            <div className="overlay">
              <strong role="status">Pausa</strong>
              <button
                className="play"
                onClick={() => navigate("playing", "resume")}
              >
                Continuar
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
              Recorde<b>{best}</b>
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

          {!paused && (
            <button
              className="pause"
              onClick={() => navigate("paused", "pause")}
            >
              <span aria-hidden="true">Ⅱ</span> Pausar
            </button>
          )}
        </aside>
      </div>
      <nav aria-label="Comandos de jogo">
        {controls.map(([action, icon, name]) => (
          <button
            key={action}
            disabled={paused}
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
    </>
  );
}
