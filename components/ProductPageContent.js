import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { affiliateUrlFor, isPublishedProduct, productDetailsFor } from "../data/catalog";
import AffiliateLink from "./AffiliateLink";
import RichContent from "./RichContent";

export default function ProductPageContent({ product, category, preview = false, trackingEnabled = false }) {
  const displayProduct = preview ? { ...product, status: "published" } : product;
  const isPublished = isPublishedProduct(displayProduct);
  const affiliateUrl = affiliateUrlFor(displayProduct);
  const details = productDetailsFor(displayProduct);
  const analysis = product.editorialAnalysis;
  const hasAnalysis = isPublished && analysis && (analysis.benefits.length || analysis.limitations.length || analysis.requirements || analysis.assessment);

  return (
    <>
      <div className="product-detail">
        <div className="product-detail-image">{product.image
          ? <Image src={product.image} alt={product.imageAlt || ""} fill sizes="(max-width: 900px) 100vw, 50vw" unoptimized={product.image.startsWith("http://127.0.0.1:") || product.image.startsWith("http://localhost:")} />
          : <span className="product-image-placeholder">Portada pendiente</span>}</div>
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
          {isPublished && product.content && <section className="product-info-section"><span className="section-kicker">CONOCE EL RECURSO</span><RichContent content={product.content} /></section>}
          <section className="product-info-section">
            <span className="section-kicker">CONTENIDO DEL PRODUCTO</span>
            <h2>¿Qué encontrarás?</h2>
            {isPublished ? (
              details.highlights.length > 0 ? (
                <ul className="product-highlights">{details.highlights.map((highlight, index) => <li key={index}><Check size={17} aria-hidden="true" /><span>{highlight}</span></li>)}</ul>
              ) : <p>Consulta el contenido y los recursos incluidos en la página oficial del producto.</p>
            ) : <p>En una ficha real se podrán detallar los contenidos, módulos y recursos incluidos. Este producto es solo un ejemplo.</p>}
            {isPublished && details.accessDetails && <div className="product-access"><strong>Modalidad de acceso</strong><p>{details.accessDetails}</p></div>}
          </section>
          <section className="product-info-section">
            <span className="section-kicker">ANTES DE ELEGIR</span>
            <h2>¿Para quién es?</h2>
            {isPublished ? <p>{details.audience || "Consulta en la página oficial a quién está dirigido este producto."}</p> : <p>Esta sección describirá a quién está dirigido el producto cuando se incorporen datos reales.</p>}
          </section>
          {hasAnalysis && <section className="product-info-section">
            <span className="section-kicker">ANÁLISIS EDITORIAL</span>
            <h2>Lo que conviene considerar.</h2>
            {(analysis.benefits.length > 0 || analysis.limitations.length > 0) && <div className="editorial-analysis-columns">
              {analysis.benefits.length > 0 && <div><h3>Ventajas</h3><ul>{analysis.benefits.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
              {analysis.limitations.length > 0 && <div className="editorial-limitations"><h3>Limitaciones</h3><ul>{analysis.limitations.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
            </div>}
            {analysis.requirements && <div className="editorial-analysis-text"><h3>Requisitos</h3><p>{analysis.requirements}</p></div>}
            {analysis.assessment && <div className="editorial-analysis-text"><h3>Valoración editorial</h3><p>{analysis.assessment}</p></div>}
          </section>}
        </div>
        <aside className="product-commercial" aria-labelledby="product-commercial-title">
          <span className="section-kicker">INFORMACIÓN COMERCIAL</span>
          <h2 id="product-commercial-title">Consulta los detalles.</h2>
          {!isPublished ? <p>Esta ficha es una demostración y no está disponible para comprar. El precio y las condiciones se mostrarán cuando estén verificados.</p> : (
            <>
              {details.priceLabel && <div className="commercial-price"><span>Precio informado</span><strong>{details.priceLabel}</strong>{details.priceVerifiedOn && <small>Revisado: {details.priceVerifiedOn}</small>}</div>}
              {details.paymentDetails && <div className="commercial-detail"><strong>Modalidad de pago</strong><p>{details.paymentDetails}</p></div>}
              {details.conditions && <div className="commercial-detail"><strong>Condiciones</strong><p>{details.conditions}</p></div>}
              <p>Revisa el precio vigente, el acceso y las condiciones en la plataforma de venta antes de comprar.</p>
              {affiliateUrl ? <div className="affiliate-action">
                {preview ? <span className="button button-dark" aria-disabled="true">Ver producto <ArrowRight size={18} /></span> : <AffiliateLink href={affiliateUrl} slug={product.slug} trackingEnabled={trackingEnabled} />}
                <p>Este enlace es de afiliado: KlikCompra podría recibir una comisión. La compra se realiza en una plataforma externa.</p>
              </div> : <p className="commercial-unavailable">Enlace de compra no disponible.</p>}
            </>
          )}
        </aside>
      </div>
    </>
  );
}
