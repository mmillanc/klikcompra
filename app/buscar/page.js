import { Search } from "lucide-react";
import CatalogLayout from "../../components/CatalogLayout";
import CategoryCard from "../../components/CategoryCard";
import ProductCard from "../../components/ProductCard";
import { categories, findCategory, normalizeSearch, products } from "../../data/catalog";

export const metadata = {
  title: "Buscar | KlikCompra",
  description: "Busca categorías y productos digitales de ejemplo en KlikCompra.",
  robots: { index: false, follow: true },
};

export default async function Buscar({ searchParams }) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = typeof rawQuery === "string" ? rawQuery.trim().slice(0, 120) : "";
  const normalizedQuery = normalizeSearch(query);
  const matchingCategories = normalizedQuery ? categories.filter((category) => normalizeSearch(`${category.name} ${category.description}`).includes(normalizedQuery)) : [];
  const matchingProducts = normalizedQuery ? products.filter((product) => normalizeSearch(`${product.title} ${product.description} ${product.format} ${findCategory(product.category)?.name}`).includes(normalizedQuery)) : [];

  return (
    <CatalogLayout breadcrumbs={[{ label: "Buscar" }]} eyebrow="ENCUENTRA ALGO NUEVO" title="¿Qué estás buscando?" description="Busca por tema, categoría o nombre de producto.">
      <form className="catalog-search-form" action="/buscar" role="search">
        <label className="sr-only" htmlFor="catalog-search">Buscar productos y categorías</label>
        <Search size={20} aria-hidden="true" />
        <input id="catalog-search" type="search" name="q" defaultValue={query} placeholder="Ej. bienestar o negocios" maxLength={120} />
        <button className="button button-dark" type="submit">Buscar</button>
      </form>
      {!normalizedQuery ? (
        <div className="search-hint"><h2>Empieza por una idea.</h2><p>Escribe una palabra o <a href="/categorias">explora todas las categorías</a>.</p></div>
      ) : (
        <>
          <div className="search-results-heading"><span className="section-kicker">RESULTADOS DE BÚSQUEDA</span><h2>Resultados para “{query}”</h2><p>{matchingCategories.length + matchingProducts.length} resultados encontrados</p></div>
          {matchingCategories.length > 0 && <section className="search-group"><h3>Categorías</h3><div className="category-grid">{matchingCategories.map((category) => <CategoryCard key={category.slug} category={category} index={categories.indexOf(category)} />)}</div></section>}
          {matchingProducts.length > 0 && <section className="search-group"><h3>Productos de ejemplo</h3><div className="product-grid">{matchingProducts.map((product) => <ProductCard key={product.slug} product={product} />)}</div></section>}
          {matchingCategories.length + matchingProducts.length === 0 && <div className="empty-state"><Search size={24} /><p>No encontramos resultados. Prueba con otra palabra o explora las categorías.</p><a className="text-link" href="/categorias">Ver categorías</a></div>}
          <p className="catalog-disclaimer">El catálogo actual contiene productos de ejemplo y no permite realizar compras.</p>
        </>
      )}
    </CatalogLayout>
  );
}
