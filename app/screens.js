import { useLocale } from "./i18n";
import { Legend } from "./playfield";
import { useState } from "react";
import { levelFor } from "../game.mjs";

const icons = {
  download: "M10 2h4v9h5l-7 7-7-7h5zM3 17h3v3h12v-3h3v6H3z",
  trophy:
    "M5 2h14v2h4v6h-2v2h-3v2h-2v2h-3v3h4v3H7v-3h4v-3H8v-2H6v-2H3v-2H1V4h4z M3 6v3h2V6z M19 6v3h2V6z",
  play: "M4 2h3v2h4v2h3v2h4v2h3v4h-3v2h-4v2h-3v2H7v2H4z",
  records: "M1 9h6v12H1z M9 3h6v18H9z M17 13h6v8h-6z",
  settings:
    "M9 1h6v3h2V3h2v2h2v2h-1v2h3v6h-3v2h1v2h-2v2h-2v-1h-2v3H9v-3H7v1H5v-2H3v-2h1v-2H1V9h3V7H3V5h2V3h2v1h2z M9 9v6h6V9z",
  star: "M11 0h2v6h2v3h3v2h6v2h-6v2h-3v3h-2v6h-2v-6H9v-3H6v-2H0v-2h6V9h3V6h2z",
};

function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
    >
      <path fillRule="evenodd" d={icons[name]} />
    </svg>
  );
}

export function Logo() {
  return (
    <h1>
      <Icon name="star" />
      ÓRBITA
      <Icon name="star" />
    </h1>
  );
}

function Best({ value }) {
  const { t, number } = useLocale();
  return (
    <div className="best">
      <Icon name="trophy" />
      {t.best} <b>{number(value)}</b>
    </div>
  );
}

function Back({ navigate }) {
  const { t } = useLocale();
  return (
    <button className="back" onClick={() => navigate("menu")}>
      {t.back}
    </button>
  );
}

export function Menu({ best, start, navigate, support, installed }) {
  const { t } = useLocale();
  return (
    <>
      <div className="floaters" aria-hidden="true">
        {["1101", "101111", "111", "010111010"].map((shape, index) => (
          <div key={shape}>
            {Array.from(shape, (cell, i) => (
              <i
                key={i}
                className={cell === "1" ? "block c" + [1, 2, 3, 5][index] : ""}
              />
            ))}
          </div>
        ))}
      </div>
      <section className="actions" aria-label={t.menu}>
        <Best value={best} />
        <button className="play" onClick={start}>
          <Icon name="play" />
          {t.play}
        </button>
        <button onClick={() => navigate("hall")}>
          <Icon name="records" />
          {t.scores}
        </button>
        <button onClick={() => navigate("settings")}>
          <Icon name="settings" />
          {t.settings}
        </button>
        {!installed && (
          <button className="download" onClick={() => navigate("install")}>
            <Icon name="download" />
            {t.download}
          </button>
        )}
        {support && (
          <button className="support-link" onClick={() => navigate("support")}>
            <span aria-hidden="true">₿</span>
            {t.support}
          </button>
        )}
      </section>
      <Legend />
    </>
  );
}

export function Settings({
  settings,
  configure,
  navigate,
  error,
  chooseLanguage,
  fromPause,
}) {
  const { t, locale, number } = useLocale();
  return (
    <section className="sheet">
      <h2>{t.settings}</h2>
      <label>
        {t.language}
        <select
          aria-label={t.language}
          value={locale}
          onChange={(e) => chooseLanguage(e.target.value)}
        >
          <option lang="pt-BR" value="pt-BR">
            Português (Brasil)
          </option>
          <option lang="en" value="en">
            English
          </option>
        </select>
      </label>
      {[
        ["effects", t.effects],
        ["music", t.music],
        ["muted", t.mute],
      ].map(([key, label]) => (
        <label key={key}>
          {label}
          <input
            type="checkbox"
            checked={settings[key]}
            onChange={(event) => configure({ [key]: event.target.checked })}
          />
        </label>
      ))}
      <label className="volume">
        {t.volume} <span>{number(settings.volume)}%</span>
        <input
          aria-label={t.volume}
          type="range"
          min="0"
          max="100"
          value={settings.volume}
          onChange={(event) =>
            configure({ volume: event.target.valueAsNumber })
          }
        />
      </label>
      {error && <p role="alert">{t.settingsError}</p>}
      {fromPause ? (
        <button className="back" onClick={() => navigate("paused")}>
          {t.backPause}
        </button>
      ) : (
        <Back navigate={navigate} />
      )}
    </section>
  );
}

export function Hall({ records, best, start, navigate, clear, click }) {
  const { t, number, date } = useLocale();
  const [confirm, setConfirm] = useState(false);
  return (
    <section className="sheet">
      <h2>{t.hall}</h2>
      <Best value={best} />
      {records.length ? (
        <table aria-label={t.local}>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">{t.nickname}</th>
              <th scope="col">{t.score}</th>
              <th scope="col">{t.lines}</th>
              <th scope="col">{t.level}</th>
              <th scope="col">{t.date}</th>
            </tr>
          </thead>
          <tbody>
            {records.map((entry, i) => (
              <tr key={entry.id}>
                <td>{i + 1}</td>
                <td>
                  <bdi>{entry.name}</bdi>
                  <small className="mobile-date">
                    {date(new Date(entry.date))}
                  </small>
                </td>
                <td>{number(entry.score)}</td>
                <td>{number(entry.lines)}</td>
                <td>{number(entry.level)}</td>
                <td>{date(new Date(entry.date))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="empty">
          {t.empty}
          <br />
          {t.emptyHint}
        </p>
      )}
      <p>{t.localOnly}</p>
      {confirm ? (
        <>
          <p role="alert">{t.clearWarning}</p>
          <button
            onClick={() => {
              click();
              setConfirm(false);
            }}
          >
            {t.cancel}
          </button>
          <button
            className="danger"
            onClick={() => {
              click();
              clear();
              setConfirm(false);
            }}
          >
            {t.confirm}
          </button>
        </>
      ) : (
        <>
          <button className="play" onClick={start}>
            {t.play}
          </button>
          <Back navigate={navigate} />
          {!!records.length && (
            <button
              className="danger"
              onClick={() => {
                click();
                setConfirm(true);
              }}
            >
              {t.clear}
            </button>
          )}
        </>
      )}
    </section>
  );
}

export function Results({ game, best, result, save, start, navigate }) {
  const { t, number } = useLocale();
  const [name, setName] = useState("");
  const [saved, setSaved] = useState("");
  const { previousBest, isRecord, position } = result;
  return (
    <section className={"sheet" + (isRecord ? " celebration" : "")}>
      {isRecord && (
        <div className="stars" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <span key={i} style={{ "--angle": i * 22.5 + "deg" }}>
              <Icon name="star" />
            </span>
          ))}
        </div>
      )}
      <h2>{isRecord ? t.record : t.over}</h2>
      <div className="score" role="status">
        {number(game.score)} {t.points}
      </div>
      {isRecord && (
        <p>
          {t.previous} {number(previousBest)} ·{" "}
          <strong>
            +{number(game.score - previousBest)} {t.points}
          </strong>
        </p>
      )}
      <dl>
        <div>
          <dt>{t.lines}</dt>
          <dd>{number(game.lines)}</dd>
        </div>
        <div>
          <dt>{t.level}</dt>
          <dd>{number(levelFor(game.lines))}</dd>
        </div>
        <div>
          <dt>{t.best}</dt>
          <dd>{number(best)}</dd>
        </div>
      </dl>
      {position && (
        <>
          <strong>{t.place.replace("{position}", number(position))}</strong>
          {saved ? (
            <p role="status">
              {t.saved} <bdi>{saved}</bdi>.
            </p>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setSaved(save(name));
              }}
            >
              <input
                aria-label={t.nickname}
                placeholder={t.nickname + " (" + t.pilot + ")"}
                autoComplete="off"
                maxLength={16}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <button>{t.save}</button>
            </form>
          )}
        </>
      )}
      <button className="play" onClick={start}>
        {t.again}
      </button>
      <button onClick={() => navigate("hall")}>{t.view}</button>
      <Back navigate={navigate} />
    </section>
  );
}
