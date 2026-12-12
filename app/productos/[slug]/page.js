import { ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import CatalogLayout from "../../../components/CatalogLayout";
import ProductCard from "../../../components/ProductCard";
import GuideCard from "../../../components/GuideCard";
import { affiliateUrlFor, findCategory, isPublishedProduct, productDetailsFor, products, relatedProductsFor } from "../../../data/catalog";
import { guides } from "../../../data/guides";
import { socialMetadata } from "../../../data/seo";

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
    alternates: { canonical: `/productos/${product.slug}` },
    ...socialMetadata({
      title: `${product.title}${isPublishedProduct(product) ? "" : " (ejemplo)"} | KlikCompra`,
      description: `${isPublishedProduct(product) ? "" : "Producto de ejemplo. "}${product.description}`,
      path: `/productos/${product.slug}`,
      image: product.image,
      imageAlt: product.imageAlt,
    }),
    ...(!isPublishedProduct(product) && { robots: { index: false, follow: true } }),
  };
}

export default async function Producto({ params }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const category = findCategory(product.category);
  const isPublished = isPublishedProduct(product);
  const affiliateUrl = affiliateUrlFor(product);
  const details = productDetailsFor(product);
  const related = relatedProductsFor(product);
  const relatedGuides = guides.filter((guide) => product.guideSlugs?.includes(guide.slug));

  return (
    <CatalogLayout
      breadcrumbs={[{ label: "Categorías", href: "/categorias" }, { label: category.name, href: `/categorias/${category.slug}` }, { label: product.title }]}
      canonicalPath={`/productos/${product.slug}`}
      eyebrow={`${category.name.toLocaleUpperCase("es")} / ${product.format.toLocaleUpperCase("es")}`}
      title={product.title}
      description={product.description}
    >
      <div className="product-detail">
        <div className="product-detail-image"><Image src={product.image} alt={product.imageAlt} fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
        <div className="product-detail-copy">
          {isPublished ? (
            <>
              <span className="detail-label">{product.format.toLocaleUpperCase("es")}</span>
              <h2>Sobre este producto</h2>
              <p>{details.overview || product.description}</p>
              {details.producer && <p className="product-producer">Por {details.producer}</p>}
            </>
          ) : (
            <>
              <span className="detail-label">VISTA PREVIA · CONTENIDO DE EJEMPLO</span>
              <h2>Una idea de lo que podrás encontrar.</h2>
              <p>Esta ficha es una demostración de la navegación. El nombre, la descripción y la imagen son ilustrativos; no representan una oferta disponible.</p>
              <div className="detail-notice"><strong>Aún no disponible para comprar</strong><p>Cuando incorporemos productos reales, podrás revisar sus características y condiciones antes de visitar la plataforma de compra.</p></div>
            </>
          )}
          <a className="text-link" href={`/categorias/${category.slug}`}>Explorar {category.name.toLocaleLowerCase("es")} <ArrowRight size={16} /></a>
        </div>
      </div>
      <div className="product-information">
        <div className="product-information-main">
          <section className="product-info-section">
            <span className="section-kicker">CONTENIDO DEL PRODUCTO</span>
            <h2>¿Qué encontrarás?</h2>
            {isPublished ? (
              details.highlights.length > 0 ? (
                <ul className="product-highlights">
                  {details.highlights.map((highlight, index) => <li key={index}><Check size={17} aria-hidden="true" /><span>{highlight}</span></li>)}
                </ul>
              ) : <p>Consulta el contenido y los recursos incluidos en la página oficial del producto.</p>
            ) : <p>En una ficha real se podrán detallar los contenidos, módulos y recursos incluidos. Este producto es solo un ejemplo.</p>}
            {isPublished && details.accessDetails && <div className="product-access"><strong>Modalidad de acceso</strong><p>{details.accessDetails}</p></div>}
          </section>
          <section className="product-info-section">
            <span className="section-kicker">ANTES DE ELEGIR</span>
            <h2>¿Para quién es?</h2>
            {isPublished ? <p>{details.audience || "Consulta en la página oficial a quién está dirigido este producto."}</p> : <p>Esta sección describirá a quién está dirigido el producto cuando se incorporen datos reales.</p>}
          </section>
        </div>
        <aside className="product-commercial" aria-labelledby="product-commercial-title">
          <span className="section-kicker">INFORMACIÓN COMERCIAL</span>
          <h2 id="product-commercial-title">Consulta los detalles.</h2>
          {!isPublished ? (
            <p>Esta ficha es una demostración y no está disponible para comprar. El precio y las condiciones se mostrarán cuando estén verificados.</p>
          ) : (
            <>
              {details.priceLabel && <div className="commercial-price"><span>Precio informado</span><strong>{details.priceLabel}</strong>{details.priceVerifiedOn && <small>Revisado: {details.priceVerifiedOn}</small>}</div>}
              {details.paymentDetails && <div className="commercial-detail"><strong>Modalidad de pago</strong><p>{details.paymentDetails}</p></div>}
              {details.conditions && <div className="commercial-detail"><strong>Condiciones</strong><p>{details.conditions}</p></div>}
              <p>Revisa el precio vigente, el acceso y las condiciones en la plataforma de venta antes de comprar.</p>
              {affiliateUrl ? (
                <div className="affiliate-action">
                  <a className="button button-dark" href={affiliateUrl} target="_blank" rel="sponsored noopener noreferrer">Ver producto <ArrowRight size={18} /></a>
                  <p>Este enlace es de afiliado: KlikCompra podría recibir una comisión. La compra se realiza en una plataforma externa.</p>
                </div>
              ) : <p className="commercial-unavailable">Enlace de compra no disponible.</p>}
            </>
          )}
        </aside>
      </div>
      {relatedGuides.length > 0 && <section className="guide-related"><h2>Guías relacionadas</h2><div className="guide-grid">{relatedGuides.map((guide) => <GuideCard key={guide.slug} guide={guide} />)}</div></section>}
      {related.length > 0 && <section className="related-products">
        <div className="section-heading"><div><span className="section-kicker">SIGUE DESCUBRIENDO</span><h2>Otras ideas para ti.</h2></div></div>
        <div className="product-grid">{related.map((item) => <ProductCard key={item.slug} product={item} />)}</div>
      </section>}
    </CatalogLayout>
  );
}
