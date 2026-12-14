const key = "orbita.language.v1";

export function detectLanguage(browser, preference) {
  if (preference === "pt-BR" || preference === "en") return preference;
  const first = browser?.languages?.[0] || browser?.language;
  return typeof first === "string" && first.toLowerCase() === "pt-br"
    ? "pt-BR"
    : "en";
}

export function loadLanguage() {
  let preference;
  try {
    preference = localStorage.getItem(key);
  } catch {
    /* Preferência do navegador */
  }
  return detectLanguage(navigator, preference);
}

export function saveLanguage(locale) {
  try {
    localStorage.setItem(key, locale);
    return true;
  } catch {
    return false;
  }
}
