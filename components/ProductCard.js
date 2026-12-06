import { ArrowUpRight } from "lucide-react";
import { findCategory, isPublishedProduct } from "../data/catalog";

export default function ProductCard({ product }) {
  const category = findCategory(product.category);

  return (
    <article className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.imageAlt} loading="lazy" />
        <span className="product-tag">{category?.name}</span>
      </div>
      <div className="product-content">
        <span className="product-format">{product.format}</span>
        <h3><a href={`/productos/${product.slug}`}>{product.title}</a></h3>
        <p>{product.description}</p>
        <div className="product-footer">
          <span>{isPublishedProduct(product) ? (product.priceLabel || "Consulta el precio") : "Producto de ejemplo"}</span>
          <a className="product-detail-link" href={`/productos/${product.slug}`} aria-label={`Conocer el producto ${product.title}`}>Conocer el producto <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </article>
  );
}
