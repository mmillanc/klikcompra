import CatalogLayout from "../../components/CatalogLayout";
import CategoryCard from "../../components/CategoryCard";
import { categories, isPublishedProduct, products } from "../../data/catalog";

export const metadata = {
  title: "Categorías | KlikCompra",
  description: "Explora categorías de cursos y recursos digitales en KlikCompra.",
  alternates: { canonical: "/categorias" },
};

export default function Categorias() {
  return (
    <CatalogLayout breadcrumbs={[{ label: "Categorías" }]} canonicalPath="/categorias" eyebrow="EXPLORA A TU MANERA" title="Encuentra tu categoría." description="Elige un tema para descubrir ideas y recursos digitales.">
      <div className="section-heading">
        <div><span className="section-kicker">UNA IDEA PARA CADA INTERÉS</span><h2>¿Por dónde quieres empezar?</h2></div>
      </div>
      <div className="category-grid">
        {categories.map((category, index) => <CategoryCard key={category.slug} category={category} index={index} />)}
      </div>
      {products.some((product) => !isPublishedProduct(product)) && <p className="catalog-disclaimer">Los productos identificados como ejemplos no están disponibles para comprar.</p>}
    </CatalogLayout>
  );
}
