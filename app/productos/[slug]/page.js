import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import CatalogLayout from "../../../components/CatalogLayout";
import ProductCard from "../../../components/ProductCard";
import { findCategory, products } from "../../../data/catalog";

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) return {};
  return {
    title: `${product.title} | KlikCompra`,
    description: product.description,
    robots: { index: false, follow: true },
  };
}

export default async function Producto({ params }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const category = findCategory(product.category);
  const related = products.filter((item) => item.slug !== slug).slice(0, 3);

  return (
    <CatalogLayout
      breadcrumbs={[{ label: "Categorías", href: "/categorias" }, { label: category.name, href: `/categorias/${category.slug}` }, { label: product.title }]}
      eyebrow={`${category.name.toLocaleUpperCase("es")} / ${product.format.toLocaleUpperCase("es")}`}
      title={product.title}
      description={product.description}
    >
      <div className="product-detail">
        <div className="product-detail-image"><img src={product.image} alt={product.imageAlt} /></div>
        <div className="product-detail-copy">
          <span className="detail-label">VISTA PREVIA · CONTENIDO DE EJEMPLO</span>
          <h2>Una idea de lo que podrás encontrar.</h2>
          <p>Esta ficha es una demostración de la navegación. El nombre, la descripción y la imagen son ilustrativos; no representan una oferta disponible.</p>
          <div className="detail-notice"><strong>Aún no disponible para comprar</strong><p>Cuando incorporemos productos reales, podrás revisar sus características y condiciones antes de visitar la plataforma de compra.</p></div>
          <a className="text-link" href={`/categorias/${category.slug}`}>Explorar {category.name.toLocaleLowerCase("es")} <ArrowRight size={16} /></a>
        </div>
      </div>
      <section className="related-products">
        <div className="section-heading"><div><span className="section-kicker">SIGUE DESCUBRIENDO</span><h2>Otras ideas para ti.</h2></div></div>
        <div className="product-grid">{related.map((item) => <ProductCard key={item.slug} product={item} />)}</div>
      </section>
    </CatalogLayout>
  );
}
