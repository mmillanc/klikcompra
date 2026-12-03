import CatalogLayout from "../../components/CatalogLayout";
import CategoryCard from "../../components/CategoryCard";
import { categories } from "../../data/catalog";

export const metadata = {
  title: "Categorías | KlikCompra",
  description: "Explora categorías de cursos y recursos digitales en KlikCompra.",
};

export default function Categorias() {
  return (
    <CatalogLayout breadcrumbs={[{ label: "Categorías" }]} eyebrow="EXPLORA A TU MANERA" title="Encuentra tu categoría." description="Elige un tema para descubrir ideas y recursos digitales.">
      <div className="section-heading">
        <div><span className="section-kicker">UNA IDEA PARA CADA INTERÉS</span><h2>¿Por dónde quieres empezar?</h2></div>
      </div>
      <div className="category-grid">
        {categories.map((category, index) => <CategoryCard key={category.slug} category={category} index={index} />)}
      </div>
      <p className="catalog-disclaimer">El catálogo actual contiene productos de ejemplo y no permite realizar compras.</p>
    </CatalogLayout>
  );
}
