import { notFound } from "next/navigation";
import CatalogLayout from "../../../components/CatalogLayout";
import ProductCard from "../../../components/ProductCard";
import ProductPageContent from "../../../components/ProductPageContent";
import GuideCard from "../../../components/GuideCard";
import { affiliateUrlFor, isPublishedProduct, relatedProductsFor } from "../../../data/catalog";
import { socialMetadata } from "../../../data/seo";
import { affiliateClickTrackingEnabled } from "../../../lib/public-affiliate-clicks";
import { getPublicCatalog, getPublicProduct } from "../../../lib/public-catalog";
import { getPublicGuides } from "../../../lib/public-guides";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getPublicProduct(slug);
  if (!product) return {};
  const title = product.metaTitle || `${product.title} | KlikCompra`;
  const description = product.metaDescription || product.description;
  return {
    title,
    description,
    alternates: { canonical: `/productos/${product.slug}` },
    ...socialMetadata({
      title: isPublishedProduct(product) ? title : `${product.title} (ejemplo) | KlikCompra`,
      description: `${isPublishedProduct(product) ? "" : "Producto de ejemplo. "}${description}`,
      path: `/productos/${product.slug}`,
      image: product.image,
      imageAlt: product.imageAlt,
    }),
    ...(!isPublishedProduct(product) && { robots: { index: false, follow: true } }),
  };
}

export default async function Producto({ params }) {
  const { slug } = await params;
  const product = await getPublicProduct(slug);
  if (!product) notFound();
  const { categories, products } = await getPublicCatalog();
  const category = categories.find((item) => item.slug === product.category);
  if (!category) notFound();
  const related = relatedProductsFor(product, products);
  const relatedGuides = (await getPublicGuides()).filter((guide) => guide.productSlugs?.includes(product.slug));
  const trackingEnabled = affiliateUrlFor(product) ? await affiliateClickTrackingEnabled() : false;

  return (
    <CatalogLayout
      breadcrumbs={[{ label: "Categorías", href: "/categorias" }, { label: category.name, href: `/categorias/${category.slug}` }, { label: product.title }]}
      canonicalPath={`/productos/${product.slug}`}
      eyebrow={`${category.name.toLocaleUpperCase("es")} / ${product.format.toLocaleUpperCase("es")}`}
      title={product.title}
      description={product.description}
    >
      <ProductPageContent product={product} category={category} trackingEnabled={trackingEnabled} />
      {relatedGuides.length > 0 && <section className="guide-related"><h2>Guías relacionadas</h2><div className="guide-grid">{relatedGuides.map((guide) => <GuideCard key={guide.slug} guide={guide} />)}</div></section>}
      {related.length > 0 && <section className="related-products">
        <div className="section-heading"><div><span className="section-kicker">SIGUE DESCUBRIENDO</span><h2>Otras ideas para ti.</h2></div></div>
        <div className="product-grid">{related.map((item) => <ProductCard key={item.slug} product={item} />)}</div>
      </section>}
    </CatalogLayout>
  );
}
