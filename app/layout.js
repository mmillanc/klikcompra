import "./globals.css";
import { siteUrl } from "../data/site";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "KlikCompra | Herramientas y conocimientos para avanzar",
  description:
    "Descubre cursos, herramientas y recursos digitales para aprender, desarrollar tus habilidades y avanzar.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
