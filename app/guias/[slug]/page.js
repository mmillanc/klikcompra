import { notFound } from "next/navigation";
import CatalogLayout from "../../../components/CatalogLayout";
import JsonLd from "../../../components/JsonLd";
import ProductCard from "../../../components/ProductCard";
import { isPublishedProduct } from "../../../data/catalog";
import { findGuide, guideDates } from "../../../data/guides";
import { defaultSocialImage, socialMetadata } from "../../../data/seo";
import { siteUrl } from "../../../data/site";
import { getPublicCatalog } from "../../../lib/public-catalog";

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) return {};
  return {
    title: `${guide.title} | KlikCompra`,
    description: guide.description,
    alternates: { canonical: `/guias/${guide.slug}` },
    ...socialMetadata({ title: `${guide.title} | KlikCompra`, description: guide.description, path: `/guias/${guide.slug}`, type: "article", ...guideDates(guide) }),
  };
}

export default async function Guia({ params }) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();
  const { categories, products } = await getPublicCatalog();
  const relatedCategories = categories.filter((category) => guide.categorySlugs.includes(category.slug));
  const relatedProducts = products.filter((product) => isPublishedProduct(product) && product.guideSlugs?.includes(guide.slug)).slice(0, 3);
  const { publishedAt, updatedAt } = guideDates(guide);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    mainEntityOfPage: `${siteUrl}/guias/${guide.slug}`,
    image: defaultSocialImage.url,
    publisher: { "@id": `${siteUrl}/#organization` },
    ...(publishedAt && { datePublished: publishedAt }),
    ...(updatedAt && { dateModified: updatedAt }),
  };

  return (
    <CatalogLayout breadcrumbs={[{ label: "Guías", href: "/guias" }, { label: guide.title }]} canonicalPath={`/guias/${guide.slug}`} eyebrow="GUÍA PRÁCTICA" title={guide.title} description={guide.description}>
      <JsonLd data={structuredData} />
      <article className="guide-article">
        {(publishedAt || updatedAt) && <p className="guide-dates">
          {publishedAt && <span>Publicado: <time dateTime={publishedAt}>{dateFormatter.format(new Date(`${publishedAt}T00:00:00Z`))}</time></span>}
          {updatedAt && <span>Actualizado: <time dateTime={updatedAt}>{dateFormatter.format(new Date(`${updatedAt}T00:00:00Z`))}</time></span>}
        </p>}
        {guide.sections.map((section) => (
          <section className="guide-article-section" key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}
          </section>
        ))}
        <p className="guide-disclosure">KlikCompra puede recibir una comisión por algunos enlaces de afiliado. <a href="/criterios-editoriales">Conoce nuestros criterios editoriales</a>.</p>
      </article>
      {relatedProducts.length > 0 && <section className="guide-related"><h2>Recursos relacionados</h2><div className="product-grid">{relatedProducts.map((product) => <ProductCard key={product.slug} product={product} />)}</div></section>}
      <section className="guide-related">
        <h2>Explora por categoría</h2>
        <div className="guide-category-links">{relatedCategories.map((category) => <a key={category.slug} href={`/categorias/${category.slug}`}>{category.name}</a>)}</div>
      </section>
    </CatalogLayout>
  );
}
