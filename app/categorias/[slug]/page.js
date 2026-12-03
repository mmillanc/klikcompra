import { notFound } from "next/navigation";
import CatalogLayout from "../../../components/CatalogLayout";
import ProductCard from "../../../components/ProductCard";
import { categories, findCategory, products } from "../../../data/catalog";

export function generateStaticParams() {
  return categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = findCategory(slug);
  if (!category) return {};
  return {
    title: `${category.name} | KlikCompra`,
    description: category.description,
    robots: { index: false, follow: true },
  };
}

export default async function Categoria({ params }) {
  const { slug } = await params;
  const category = findCategory(slug);
  if (!category) notFound();
  const categoryProducts = products.filter((product) => product.category === slug);

  return (
    <CatalogLayout breadcrumbs={[{ label: "Categorías", href: "/categorias" }, { label: category.name }]} eyebrow="EXPLORA POR CATEGORÍA" title={category.name} description={category.description}>
      <div className="section-heading">
        <div><span className="section-kicker">UNA SELECCIÓN PARA TI</span><h2>Ideas para descubrir.</h2><p>Estos productos son una muestra de cómo se verá el catálogo.</p></div>
      </div>
      {categoryProducts.length > 0 ? (
        <div className="product-grid">{categoryProducts.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
      ) : (
        <div className="empty-state"><p>Aún no hay productos en esta categoría.</p><a className="text-link" href="/categorias">Explorar otras categorías</a></div>
      )}
      <p className="catalog-disclaimer">Productos de ejemplo. No están disponibles para comprar.</p>
    </CatalogLayout>
  );
}
