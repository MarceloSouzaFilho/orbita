import { landing, levelFor } from "../game.mjs";
import play from "../locales/play.json";
import { useLocale } from "./i18n";
import Controls from "./controls";

function icon(path) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

const controls = [
  ["left", icon("M20 12H4m7-7-7 7 7 7"), "←"],
  ["right", icon("M4 12h16m-7-7 7 7-7 7"), "→"],
  ["rotate", icon("M20 10a8 8 0 1 0 0 5M20 4v6h-6"), "↑"],
  ["down", icon("M12 4v16m-7-7 7 7 7-7"), "↓"],
  ["drop", icon("M12 3v13m-6-6 6 6 6-6M4 21h16")],
];
const shortcuts = [...controls, ["pause", icon("M9 5v14M15 5v14"), "P"]];

export function Legend() {
  const { locale } = useLocale();
  const labels = play[locale];
  return (
    <section className="legend" aria-label={labels.controls}>
      <h3>{labels.controls}</h3>
      <ul>
        {shortcuts.map(([action, symbol, key]) => (
          <li key={action} className={action + "-hint"}>
            {symbol}
            <span>{action === "drop" ? labels.instant : labels[action]}</span>
            <kbd>{key || labels.space}</kbd>
          </li>
        ))}
      </ul>
      <p>{labels.guide}</p>
    </section>
  );
}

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
  const { locale, number } = useLocale();
  const labels = play[locale];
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
            ? labels.one
            : number(cleared.length) + " " + labels.many}
          {levelUp && (
            <strong>
              {labels.level} {number(level)}
            </strong>
          )}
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
  start,
  openSettings,
}) {
  const { locale, number } = useLocale();
  const labels = play[locale];
  const level = levelFor(game.lines);

  if (paused) {
    return (
      <section className="sheet paused">
        <h2 role="status">{labels.paused}</h2>
        <button className="play" onClick={() => navigate("playing", "resume")}>
          {labels.resume}
        </button>
        <Legend />
        <div className="pause-actions">
          <button onClick={() => openSettings()}>{labels.settings}</button>
          <button
            onClick={() => {
              if (window.confirm(labels.confirm)) start();
            }}
          >
            {labels.restart}
          </button>
        </div>
        <button className="back" onClick={() => navigate("menu")}>
          {labels.back}
        </button>
      </section>
    );
  }

  return (
    <>
      <div className="console">
        <section className="board" aria-label={labels.board}>
          <Board game={game} />
          {impact && <Impact key={impact.key} impact={impact} level={level} />}
        </section>
        <aside>
          <section className="panel stats" aria-live="polite">
            <div>
              {labels.score}
              <b>{number(game.score)}</b>
            </div>
            <div>
              {labels.best}
              <b>{number(best)}</b>
            </div>
            <div>
              {labels.lines}
              <b>{number(game.lines)}</b>
            </div>
            <div>
              {labels.level}
              <b>{number(level)}</b>
            </div>
          </section>
          <section className="panel next">
            {labels.next}
            <Preview piece={game.next} />
          </section>
          <section className="panel guide">
            <header>{labels.controls}</header>
            {controls.map(([action, , key]) => (
              <div key={action}>
                <kbd>{key || labels.space}</kbd>
                {labels[action]}
              </div>
            ))}
          </section>
          <button
            className="pause"
            onContextMenu={(event) => event.preventDefault()}
            onClick={() => navigate("paused", "pause")}
          >
            <span aria-hidden="true">Ⅱ</span> {labels.pause}
          </button>
        </aside>
      </div>
      <Controls controls={controls} labels={labels} move={move} />
      <p className="instructions">{labels.guide}</p>
    </>
  );
}
