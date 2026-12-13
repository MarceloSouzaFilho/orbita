import { useState } from "react";
import { levelFor } from "../game.mjs";

const icons = {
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
  return (
    <div className="best">
      <Icon name="trophy" />
      Recorde <b>{String(value).padStart(6, "0")}</b>
    </div>
  );
}

function Back({ navigate }) {
  return (
    <button className="back" onClick={() => navigate("menu")}>
      Voltar ao menu
    </button>
  );
}

export function Menu({ best, start, navigate }) {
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
      <section className="actions" aria-label="Menu principal">
        <Best value={best} />
        <button className="play" onClick={start}>
          <Icon name="play" />
          Jogar
        </button>
        <button onClick={() => navigate("hall")}>
          <Icon name="records" />
          Recordes
        </button>
        <button onClick={() => navigate("settings")}>
          <Icon name="settings" />
          Configurações
        </button>
      </section>
      <footer>
        <span lang="en">
          Developed by <strong>AIvengers</strong>
        </span>{" "}
        · v1.0.0
      </footer>
    </>
  );
}

export function Settings({ settings, configure, navigate, error }) {
  return (
    <section className="sheet">
      <h2>Configurações</h2>
      {[
        ["effects", "Efeitos sonoros"],
        ["music", "Música ambiente"],
        ["muted", "Silenciar"],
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
        Volume geral <span>{settings.volume}%</span>
        <input
          aria-label="Volume geral"
          type="range"
          min="0"
          max="100"
          value={settings.volume}
          onChange={(event) =>
            configure({ volume: event.target.valueAsNumber })
          }
        />
      </label>
      {error && (
        <p role="alert">
          As preferências valem apenas nesta aba. O navegador não conseguiu
          salvá-las.
        </p>
      )}
      <Back navigate={navigate} />
    </section>
  );
}

export function Hall({ records, best, start, navigate, clear, click }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <section className="sheet">
      <h2>Hall da Fama</h2>
      <Best value={best} />
      {records.length ? (
        <table aria-label="Recordes locais">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Apelido</th>
              <th scope="col">Pontos</th>
              <th scope="col">Linhas</th>
              <th scope="col">Nível</th>
              <th scope="col">Data</th>
            </tr>
          </thead>
          <tbody>
            {records.map((entry, i) => (
              <tr key={entry.id}>
                <td>{i + 1}</td>
                <td>
                  <bdi>{entry.name}</bdi>
                </td>
                <td>{entry.score}</td>
                <td>{entry.lines}</td>
                <td>{entry.level}</td>
                <td>{new Date(entry.date).toLocaleDateString("pt-BR")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="empty">
          Ainda não há recordes.
          <br />
          Complete uma linha para entrar no Hall da Fama!
        </p>
      )}
      <p>Os recordes ficam apenas neste navegador.</p>
      {confirm ? (
        <>
          <p role="alert">Apagar todos os recordes? Esta ação é permanente.</p>
          <button
            onClick={() => {
              click();
              setConfirm(false);
            }}
          >
            Cancelar
          </button>
          <button
            className="danger"
            onClick={() => {
              click();
              clear();
              setConfirm(false);
            }}
          >
            Confirmar limpeza
          </button>
        </>
      ) : (
        <>
          <button className="play" onClick={start}>
            Jogar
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
              Limpar recordes
            </button>
          )}
        </>
      )}
    </section>
  );
}

export function Results({ game, best, result, save, start, navigate }) {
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
      <h2>{isRecord ? "NOVO RECORDE!" : "Fim de jogo"}</h2>
      <div className="score" role="status">
        {game.score} pontos
      </div>
      {isRecord && (
        <p>
          Recorde anterior {previousBest} ·{" "}
          <strong>+{game.score - previousBest} pontos</strong>
        </p>
      )}
      <dl>
        <div>
          <dt>Linhas</dt>
          <dd>{game.lines}</dd>
        </div>
        <div>
          <dt>Nível</dt>
          <dd>{levelFor(game.lines)}</dd>
        </div>
        <div>
          <dt>Recorde</dt>
          <dd>{best}</dd>
        </div>
      </dl>
      {position && (
        <>
          <strong>{position}º lugar no Hall da Fama</strong>
          {saved ? (
            <p role="status">
              Apelido salvo como <bdi>{saved}</bdi>.
            </p>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setSaved(save(name));
              }}
            >
              <input
                aria-label="Apelido"
                placeholder="Apelido (Piloto)"
                autoComplete="off"
                maxLength={16}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <button>Salvar apelido</button>
            </form>
          )}
        </>
      )}
      <button className="play" onClick={start}>
        Jogar novamente
      </button>
      <button onClick={() => navigate("hall")}>Ver recordes</button>
      <Back navigate={navigate} />
    </section>
  );
}
