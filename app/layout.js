import "./globals.css";
import { DM_Sans, Manrope } from "next/font/google";
import { siteUrl } from "../data/site";
import { defaultSocialImage } from "../data/seo";
import JsonLd from "../components/JsonLd";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "KlikCompra | Herramientas y conocimientos para avanzar",
  description:
    "Descubre cursos, herramientas y recursos digitales para aprender, desarrollar tus habilidades y avanzar.",
  openGraph: { type: "website", siteName: "KlikCompra", locale: "es_CL", images: [defaultSocialImage] },
  twitter: { card: "summary_large_image", images: [defaultSocialImage.url] },
};

export default function RootLayout({ children }) {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "KlikCompra",
    url: siteUrl,
    logo: `${siteUrl}/brand/mark.png`,
  };
  return (
    <html lang="es" className={`${dmSans.variable} ${manrope.variable}`}>
      <body><JsonLd data={organization} />{children}</body>
    </html>
  );
}
