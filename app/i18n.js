import { createContext, useContext, useMemo } from "react";
import pt from "../locales/pt-BR.json";
import en from "../locales/en.json";

const messages = { "pt-BR": pt, en };
export const Language = createContext(null);

export function useLocale() {
  const locale = useContext(Language);
  return useMemo(
    () => ({
      locale,
      t: messages[locale],
      number: new Intl.NumberFormat(locale).format,
      date: new Intl.DateTimeFormat(locale).format,
    }),
    [locale],
  );
}
