import "./style.css";

import "./extras.css";
import en from "../locales/en.json";
const title = "Órbita";
const description = en.desc;
// Só declarar endereços absolutos depois de confirmar a origem de produção.
const origin = process.env.SITE_ORIGIN || "https://playorbita.vercel.app";
const images = origin ? [new URL("/share.png", origin).href] : undefined;

export const metadata = {
  title,
  description,
  icons: { icon: "/icon.svg" },
  openGraph: {
    title,
    description,
    url: origin,
    locale: "en_US",
    alternateLocale: "pt_BR",
    type: "website",
    images,
  },
  twitter: { card: "summary_large_image", title, description, images },
  ...(origin && { alternates: { canonical: origin } }),
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
