import { useState } from "react";
import { useLocale } from "./i18n";

export default function Support({ support, navigate }) {
  const { t } = useLocale();
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(support.address);
      setStatus(t.copied);
    } catch {
      setStatus(t.copyError);
    }
  }
  return (
    <section className="sheet contribution" aria-labelledby="support-title">
      <h2 id="support-title">{t.title}</h2>
      <p>
        {t.intro} {t.optional}
      </p>
      <strong>
        <span aria-hidden="true">₿ </span>
        {t.network}
      </strong>
      <img src={support.qr} alt={t.qr} width="212" height="212" />
      <code dir="ltr">{support.address}</code>
      <button onClick={copy}>{t.copy}</button>
      <div role="status">{status}</div>
      <a href={support.uri}>{t.wallet}</a>
      <p>{t.fees}</p>
      <p>{t.thanks}</p>
      <button className="back" onClick={() => navigate("menu")}>
        {t.back}
      </button>
    </section>
  );
}
