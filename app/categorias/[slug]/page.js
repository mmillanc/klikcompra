import { notFound } from "next/navigation";
import CatalogLayout from "../../../components/CatalogLayout";
import ProductCard from "../../../components/ProductCard";
import GuideCard from "../../../components/GuideCard";
import CategoryIntro from "../../../components/CategoryIntro";
import { isPublishedProduct } from "../../../data/catalog";
import { getPublicCatalog, getPublicCategory } from "../../../lib/public-catalog";
import { getPublicGuides } from "../../../lib/public-guides";
import { getPublicComparisons } from "../../../lib/public-comparisons";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [{ products }, guides, category, comparisons] = await Promise.all([getPublicCatalog(), getPublicGuides(), getPublicCategory(slug), getPublicComparisons()]);
  if (!category) return {};
  return {
    title: category.metaTitle || `${category.name} | KlikCompra`,
    description: category.metaDescription || category.description,
    alternates: { canonical: `/categorias/${category.slug}` },
    ...(!products.some((product) => product.category === slug && isPublishedProduct(product)) && !guides.some((guide) => guide.status === "published" && guide.categorySlugs.includes(slug)) && !comparisons.some((item) => item.categorySlugs.includes(slug)) && { robots: { index: false, follow: true } }),
  };
}

export default async function Categoria({ params }) {
  const { slug } = await params;
  const [{ products }, guides, category, comparisons] = await Promise.all([getPublicCatalog(), getPublicGuides(), getPublicCategory(slug), getPublicComparisons()]);
  if (!category) notFound();
  const categoryProducts = products.filter((product) => product.category === slug);
  const relatedGuides = guides.filter((guide) => guide.categorySlugs.includes(slug));
  const relatedComparisons = comparisons.filter((item) => item.categorySlugs.includes(slug));

  return (
    <CatalogLayout breadcrumbs={[{ label: "Categorías", href: "/categorias" }, { label: category.name }]} canonicalPath={`/categorias/${category.slug}`} eyebrow="EXPLORA POR CATEGORÍA" title={category.name} description={category.description}>
      <CategoryIntro category={category} />
      <div className="section-heading">
        <div><span className="section-kicker">UNA SELECCIÓN PARA TI</span><h2>Ideas para descubrir.</h2><p>Explora los recursos de esta categoría.</p></div>
      </div>
      {categoryProducts.length > 0 ? (
        <div className="product-grid">{categoryProducts.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
      ) : (
        <div className="empty-state"><p>Aún no hay productos en esta categoría.</p><a className="text-link" href="/categorias">Explorar otras categorías</a></div>
      )}
      {categoryProducts.some((product) => !isPublishedProduct(product)) && <p className="catalog-disclaimer">Los productos identificados como ejemplos no están disponibles para comprar.</p>}
      {relatedGuides.length > 0 && <section className="guide-related"><h2>Guías para elegir</h2><div className="guide-grid">{relatedGuides.map((guide) => <GuideCard key={guide.slug} guide={guide} />)}</div></section>}
      {relatedComparisons.length > 0 && <section className="guide-related"><h2>Comparativas para decidir</h2><div className="guide-grid">{relatedComparisons.map((item) => <GuideCard key={item.slug} guide={item} comparison />)}</div></section>}
    </CatalogLayout>
  );
}
