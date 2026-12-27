import Image from "next/image";

function AnalysisList({ title, items }) {
  return <div className="comparison-analysis"><h4>{title}</h4>{items.length ? <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul> : <p>No informadas.</p>}</div>;
}

export default function ComparisonProducts({ products, preview = false }) {
  return <section className="comparison-section">
    <div className="section-heading"><div><span className="section-kicker">ALTERNATIVAS</span><h2>Compara los recursos.</h2><p>La información procede del análisis editorial de cada ficha. Consulta sus condiciones vigentes antes de elegir.</p></div></div>
    <div className="comparison-grid">{products.map((product) => <article className="comparison-product" key={product.slug}>
      {product.image && <div className="comparison-product-image"><Image src={product.image} alt={product.imageAlt} fill sizes="(max-width: 700px) 100vw, 33vw" unoptimized={product.image.startsWith("http://127.0.0.1:") || product.image.startsWith("http://localhost:")} /></div>}
      <span className="section-kicker">{product.format}</span>
      <h3>{product.title}</h3>
      {product.description && <p>{product.description}</p>}
      <div className="comparison-analysis"><h4>Para quién</h4><p>{product.analysis.audience || "No informado."}</p></div>
      <AnalysisList title="Ventajas" items={product.analysis.benefits} />
      <AnalysisList title="Limitaciones" items={product.analysis.limitations} />
      {product.analysis.requirements && <div className="comparison-analysis"><h4>Requisitos</h4><p>{product.analysis.requirements}</p></div>}
      {product.analysis.assessment && <div className="comparison-analysis"><h4>Valoración editorial</h4><p>{product.analysis.assessment}</p></div>}
      {product.priceLabel && <div className="comparison-analysis"><h4>Precio informado</h4><p>{product.priceLabel} · Revisado: {product.priceVerifiedOn}</p></div>}
      {preview ? <span className="text-link" aria-disabled="true">Ver ficha del recurso</span> : <a className="text-link" href={`/productos/${product.slug}`}>Ver ficha del recurso →</a>}
    </article>)}</div>
    {products.length < 2 && <p className="catalog-disclaimer">Se necesitan al menos dos productos publicados en categorías activas para mostrar esta comparativa.</p>}
  </section>;
}
