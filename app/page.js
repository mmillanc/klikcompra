import Storefront from "../components/Storefront";
import { socialMetadata } from "../data/seo";
import { getPublicCatalog } from "../lib/public-catalog";
import { getPublicGuides } from "../lib/public-guides";

export const dynamic = "force-dynamic";

export const metadata = {
  alternates: { canonical: "/" },
  ...socialMetadata({
    title: "KlikCompra | Herramientas y conocimientos para avanzar",
    description: "Descubre cursos, herramientas y recursos digitales para aprender, desarrollar tus habilidades y avanzar.",
    path: "/",
  }),
};

export default async function Home() {
  const [{ categories, products }, guides] = await Promise.all([getPublicCatalog(), getPublicGuides()]);
  return <Storefront categories={categories} products={products} guides={guides} />;
}
