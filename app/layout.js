import "./style.css";

const title = "Órbita | AIvengers";
const description =
  "Encaixe blocos, complete linhas e conquiste o Hall da Fama neste arcade espacial dos AIvengers.";
// Só declarar endereços absolutos depois de confirmar a origem de produção.
const origin = process.env.SITE_ORIGIN;
const images = origin ? [new URL("/share.png", origin).href] : undefined;

export const metadata = {
  title,
  description,
  icons: { icon: "/icon.svg" },
  openGraph: { title, description, locale: "pt_BR", type: "website", images },
  twitter: { card: "summary_large_image", title, description, images },
  ...(origin && { alternates: { canonical: origin } }),
};

export default function Layout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
