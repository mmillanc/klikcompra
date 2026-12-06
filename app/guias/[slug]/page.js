import { notFound } from "next/navigation";
import CatalogLayout from "../../../components/CatalogLayout";
import ProductCard from "../../../components/ProductCard";
import { categories, isPublishedProduct, products } from "../../../data/catalog";
import { findGuide, guides } from "../../../data/guides";
import { siteUrl } from "../../../data/site";

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) return {};
  return { title: `${guide.title} | KlikCompra`, description: guide.description, alternates: { canonical: `/guias/${guide.slug}` } };
}

export default async function Guia({ params }) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();
  const relatedCategories = categories.filter((category) => guide.categorySlugs.includes(category.slug));
  const relatedProducts = products.filter((product) => isPublishedProduct(product) && product.guideSlugs?.includes(guide.slug)).slice(0, 3);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    mainEntityOfPage: `${siteUrl}/guias/${guide.slug}`,
    publisher: { "@type": "Organization", name: "KlikCompra" },
  };

  return (
    <CatalogLayout breadcrumbs={[{ label: "Guías", href: "/guias" }, { label: guide.title }]} eyebrow="GUÍA PRÁCTICA" title={guide.title} description={guide.description}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <article className="guide-article">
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
