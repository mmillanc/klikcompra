import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { findCategory, isPublishedProduct } from "../data/catalog";

export default function ProductCard({ product }) {
  const category = findCategory(product.category);

  return (
    <article className="product-card">
      <div className="product-image">
        {product.image ? <Image src={product.image} alt={product.imageAlt || ""} fill sizes="(max-width: 480px) 100vw, (max-width: 1000px) 50vw, 25vw" unoptimized={product.image.startsWith("http://127.0.0.1:") || product.image.startsWith("http://localhost:")} /> : <span className="product-image-placeholder">Portada pendiente</span>}
        <span className="product-tag">{product.categoryName || category?.name}</span>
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
