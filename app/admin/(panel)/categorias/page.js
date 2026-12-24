import Link from "next/link";
import CategoryForm from "../../../../components/admin/CategoryForm";
import { requireAdmin } from "../../../../lib/admin-auth";

export default async function AdminCategories({ searchParams }) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const { data: categories, error } = await supabase.from("categories")
    .select("id, name, slug, description, active").order("name");

  return (
    <>
      <div className="admin-page-heading"><p className="admin-eyebrow">ORGANIZACIÓN</p><h1>Categorías</h1><p>Organiza las recomendaciones y guías por temas y necesidades.</p></div>
      <p className="admin-notice">Las categorías activas pueden aparecer en el sitio y en la API pública. No incluyas información privada.</p>
      <div className="admin-category-layout">
        <CategoryForm created={params.creada === "1"} />
        <section className="admin-list-panel">
          <div className="admin-panel-heading"><h2>Categorías en Supabase</h2><span>{error ? "—" : categories.length}</span></div>
          {error ? <p className="admin-empty">No se pudieron consultar las categorías.</p>
            : categories.length === 0 ? <p className="admin-empty">Aún no hay categorías. Crea la primera para comenzar a organizar productos.</p>
              : <ul className="admin-category-list">{categories.map((category) => <li key={category.id}><Link href={`/admin/categorias/${category.id}`}><strong>{category.name} ↗</strong><span>/{category.slug}{category.active ? "" : " · Inactiva"}</span>{category.description && <p>{category.description}</p>}</Link></li>)}</ul>}
        </section>
      </div>
      <p className="admin-back-link"><Link href="/admin/productos">Ir a productos →</Link></p>
    </>
  );
}
