import "./style.css";

export const metadata = {
  title: "Órbita | AIvengers",
  description: "Encaixe blocos e complete linhas numa aventura espacial.",
};

export default function Layout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
