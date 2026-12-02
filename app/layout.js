import "./globals.css";

export const metadata = {
  title: "KlikCompra | Ideas para aprender y crecer",
  description:
    "Descubre cursos y recursos digitales para aprender, crear y dar el siguiente paso.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
