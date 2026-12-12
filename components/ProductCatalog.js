"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import ProductCard from "./ProductCard";
import { matchesProduct } from "../data/catalog";

export default function ProductCatalog({ categories, products }) {
  const [category, setCategory] = useState("todos");
  const [search, setSearch] = useState("");
  const filteredProducts = products.filter((product) => {
    const matchesCategory = category === "todos" || product.category === category;
    return matchesCategory && matchesProduct(product, search);
  });

  return (
    <>
      {products.length === 0 ? (
        <div className="empty-state"><p>Aún no hay productos destacados.</p></div>
      ) : <>
      <div className="catalog-controls">
        <div className="filter-list" aria-label="Filtrar por categoría">
          {[{ slug: "todos", name: "Todos" }, ...categories].map(({ slug, name }) => (
            <button key={slug} className={category === slug ? "filter active" : "filter"} aria-pressed={category === slug} onClick={() => setCategory(slug)}>{name}</button>
          ))}
        </div>
        <label className="search"><Search size={18} /><span className="sr-only">Buscar en destacados</span><input type="search" placeholder="Buscar en destacados..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      </div>
      <div className="product-grid">
        {filteredProducts.map((product) => <ProductCard key={product.slug} product={product} />)}
      </div>
      {filteredProducts.length === 0 && <div className="empty-state"><Search size={24} /><p>No encontramos resultados en esta selección. Prueba con otra búsqueda o categoría.</p><button onClick={() => { setSearch(""); setCategory("todos"); }}>Ver todos los destacados</button></div>}
      </>}
    </>
  );
}
