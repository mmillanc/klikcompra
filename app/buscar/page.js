import { Search } from "lucide-react";
import CatalogLayout from "../../components/CatalogLayout";
import CategoryCard from "../../components/CategoryCard";
import ProductCard from "../../components/ProductCard";
import GuideCard from "../../components/GuideCard";
import { isPublishedProduct, matchesCategory, matchesProduct, normalizeSearch } from "../../data/catalog";
import { matchesGuide } from "../../data/guides";
import { getPublicCatalog } from "../../lib/public-catalog";
import { getPublicGuides } from "../../lib/public-guides";
import { getPublicComparisons } from "../../lib/public-comparisons";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Buscar | KlikCompra",
  description: "Busca categorías, productos, guías y comparativas en KlikCompra.",
  robots: { index: false, follow: true },
};

export default async function Buscar({ searchParams }) {
  const params = await searchParams;
  const [{ categories, products }, guides, comparisons] = await Promise.all([getPublicCatalog(), getPublicGuides(), getPublicComparisons()]);
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = typeof rawQuery === "string" ? rawQuery.trim().slice(0, 120) : "";
  const normalizedQuery = normalizeSearch(query);
  const matchingCategories = normalizedQuery ? categories.filter((category) => matchesCategory(category, query)) : [];
  const matchingProducts = normalizedQuery ? products.filter((product) => matchesProduct(product, query)) : [];
  const matchingGuides = normalizedQuery ? guides.filter((guide) => matchesGuide(guide, query)) : [];
  const matchingComparisons = normalizedQuery ? comparisons.filter((item) => {
    const text = normalizeSearch([item.title, item.description, ...item.productTitles].join(" "));
    return normalizedQuery.split(/\s+/).filter(Boolean).every((term) => text.includes(term));
  }) : [];
  const resultCount = matchingCategories.length + matchingProducts.length + matchingGuides.length + matchingComparisons.length;

  return (
    <CatalogLayout breadcrumbs={[{ label: "Buscar" }]} eyebrow="ENCUENTRA ALGO NUEVO" title="¿Qué estás buscando?" description="Busca por tema, categoría, producto, guía o comparativa.">
      <form className="catalog-search-form" action="/buscar" role="search">
        <label className="sr-only" htmlFor="catalog-search">Buscar productos, categorías, guías y comparativas</label>
        <Search size={20} aria-hidden="true" />
        <input id="catalog-search" type="search" name="q" defaultValue={query} placeholder="Ej. bienestar o negocios" maxLength={120} />
        <button className="button button-dark" type="submit">Buscar</button>
      </form>
      {!normalizedQuery ? (
        <div className="search-hint"><h2>Empieza por una idea.</h2><p>Escribe una palabra o <a href="/categorias">explora todas las categorías</a>.</p></div>
      ) : (
        <>
          <div className="search-results-heading"><span className="section-kicker">RESULTADOS DE BÚSQUEDA</span><h2>Resultados para “{query}”</h2><p>{resultCount} resultados encontrados</p></div>
          {matchingCategories.length > 0 && <section className="search-group"><h3>Categorías</h3><div className="category-grid">{matchingCategories.map((category) => <CategoryCard key={category.slug} category={category} index={categories.indexOf(category)} />)}</div></section>}
          {matchingProducts.length > 0 && <section className="search-group"><h3>Productos</h3><div className="product-grid">{matchingProducts.map((product) => <ProductCard key={product.slug} product={product} />)}</div></section>}
          {matchingGuides.length > 0 && <section className="search-group"><h3>Guías</h3><div className="guide-grid">{matchingGuides.map((guide) => <GuideCard key={guide.slug} guide={guide} />)}</div></section>}
          {matchingComparisons.length > 0 && <section className="search-group"><h3>Comparativas</h3><div className="guide-grid">{matchingComparisons.map((item) => <GuideCard key={item.slug} guide={item} comparison />)}</div></section>}
          {resultCount === 0 && <div className="empty-state"><Search size={24} /><p>No encontramos resultados. Prueba con otra palabra o explora las categorías.</p><a className="text-link" href="/categorias">Ver categorías</a></div>}
          {matchingProducts.some((product) => !isPublishedProduct(product)) && <p className="catalog-disclaimer">Los productos identificados como ejemplos no están disponibles para comprar.</p>}
        </>
      )}
    </CatalogLayout>
  );
}
