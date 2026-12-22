import { useEffect, useState } from "react";
import { useLocale } from "./i18n";

export function useInstallation() {
  const [installed, setInstalled] = useState(false);
  const [offer, setOffer] = useState(null);
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const mode = matchMedia("(display-mode: standalone)");
    const refresh = () => setInstalled(mode.matches || !!navigator.standalone);
    const connection = () => setOnline(navigator.onLine !== false);
    const complete = () => {
      setInstalled(true);
      setOffer(null);
    };
    // O navegador libera a oferta uma vez. Só a mostramos após o toque.
    const capture = (event) => {
      event.preventDefault();
      setOffer(event);
    };
    refresh();
    connection();
    mode.addEventListener("change", refresh);
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", complete);
    window.addEventListener("online", connection);
    window.addEventListener("offline", connection);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js?v=" + process.env.ORBITA_CACHE_VERSION, {updateViaCache:"none"})
        .then(() => navigator.serviceWorker.ready)
        .then(() => setReady(true))
        .catch(() => setReady(false));
    }
    return () => {
      mode.removeEventListener("change", refresh);
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", complete);
      window.removeEventListener("online", connection);
      window.removeEventListener("offline", connection);
    };
  }, []);

  async function prompt() {
    setOffer(null);
    await offer.prompt();
    return (await offer.userChoice).outcome;
  }

  return { installed, offer, ready, online, prompt };
}

export function Install({state, navigate}) {
  const { t } = useLocale();
  const [cancelled, setCancelled] = useState(false);
  const [selected, setSelected] = useState(() => {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 1;
    return /Android/.test(ua) ? 0 : 2;
  });
  const devices = [
    ["Android", t.androidSteps],
    ["iPhone / iPad", t.iosSteps],
    [t.desktop, t.desktopSteps],
  ];
  return (
    <section className="sheet installer" aria-labelledby="install-title">
      <img src="/orbita-192.png" alt="" width="64" height="64" />
      <h2 id="install-title">{t.installTitle}</h2>
      <p>{t.introPwa}</p>
      <div role="status">
        {state.installed ? t.installed : cancelled ? t.installFallback :
          state.ready ? "✓ " + t.savedOffline : ""}
      </div>
      {!state.installed && <>
        {state.offer && <button className="play" onClick={async () => {
          try {
            setCancelled(await state.prompt() !== "accepted");
          } catch {
            setCancelled(true);
          }
        }}>{t.installNow}</button>}
        <h3>{t.manualInstall}</h3>
        <div className="devices">
          {devices.map(([name, steps], index) => (
            <div key={name}>
              <button aria-expanded={selected === index}
                aria-controls={"steps-" + index}
                onClick={() => setSelected(selected === index ? -1 : index)}>
                {name}<span aria-hidden="true">{selected === index ? "−" : "+"}</span>
              </button>
              <p hidden={selected !== index} id={"steps-" + index}>{steps}</p>
            </div>
          ))}
        </div>
        <p className="tip">{t.installTip}</p>
      </>}
      <button className="back" onClick={() => navigate("menu")}>{t.back}</button>
    </section>
  );
}
