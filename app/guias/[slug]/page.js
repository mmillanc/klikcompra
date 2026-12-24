import { notFound } from "next/navigation";
import CatalogLayout from "../../../components/CatalogLayout";
import JsonLd from "../../../components/JsonLd";
import ProductCard from "../../../components/ProductCard";
import GuideArticle from "../../../components/GuideArticle";
import { isPublishedProduct } from "../../../data/catalog";
import { guideDates } from "../../../data/guides";
import { defaultSocialImage, socialMetadata } from "../../../data/seo";
import { siteUrl } from "../../../data/site";
import { getPublicCatalog } from "../../../lib/public-catalog";
import { getPublicGuide } from "../../../lib/public-guides";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = await getPublicGuide(slug);
  if (!guide) return {};
  const title = guide.metaTitle || `${guide.title} | KlikCompra`;
  const description = guide.metaDescription || guide.description;
  return {
    title,
    description,
    alternates: { canonical: `/guias/${guide.slug}` },
    ...socialMetadata({ title, description, path: `/guias/${guide.slug}`, image: guide.image, imageAlt: guide.imageAlt, type: "article", ...guideDates(guide) }),
  };
}

export default async function Guia({ params }) {
  const { slug } = await params;
  const guide = await getPublicGuide(slug);
  if (!guide) notFound();
  const { categories, products } = await getPublicCatalog();
  const relatedCategories = categories.filter((category) => guide.categorySlugs.includes(category.slug));
  const relatedProducts = products.filter((product) => isPublishedProduct(product) && guide.productSlugs?.includes(product.slug)).slice(0, 3);
  const { publishedAt, updatedAt } = guideDates(guide);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    mainEntityOfPage: `${siteUrl}/guias/${guide.slug}`,
    image: guide.image?.startsWith("https://") ? guide.image : defaultSocialImage.url,
    publisher: { "@id": `${siteUrl}/#organization` },
    ...(publishedAt && { datePublished: publishedAt }),
    ...(updatedAt && { dateModified: updatedAt }),
  };

  return (
    <CatalogLayout breadcrumbs={[{ label: "Guías", href: "/guias" }, { label: guide.title }]} canonicalPath={`/guias/${guide.slug}`} eyebrow="GUÍA PRÁCTICA" title={guide.title} description={guide.description}>
      <JsonLd data={structuredData} />
      <GuideArticle guide={guide} />
      {relatedProducts.length > 0 && <section className="guide-related"><h2>Recursos relacionados</h2><div className="product-grid">{relatedProducts.map((product) => <ProductCard key={product.slug} product={product} />)}</div></section>}
      {relatedCategories.length > 0 && <section className="guide-related">
        <h2>Explora por categoría</h2>
        <div className="guide-category-links">{relatedCategories.map((category) => <a key={category.slug} href={`/categorias/${category.slug}`}>{category.name}</a>)}</div>
      </section>}
    </CatalogLayout>
  );
}
