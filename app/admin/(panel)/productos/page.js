import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { requireAdmin } from "../../../../lib/admin-auth";

const labels = { draft: "Borrador", published: "Publicado", archived: "Archivado" };
const pageSize = 20;

export default async function AdminProducts({ searchParams }) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const status = typeof params.estado === "string" && Object.hasOwn(labels, params.estado) ? params.estado : "";
  const page = typeof params.pagina === "string" && /^\d{1,4}$/.test(params.pagina) ? Math.max(1, Number(params.pagina)) : 1;
  let request = supabase.from("products").select("id, title, slug, status, updated_at, category:categories(name)", { count: "exact" })
    .order("updated_at", { ascending: false }).order("id").range((page - 1) * pageSize, page * pageSize - 1);
  if (status) request = request.eq("status", status);
  if (query) request = request.ilike("title", `%${query.replace(/[\\%_]/g, "\\$&")}%`);
  const { data: products, error, count } = await request;
  const pageLink = (nextPage) => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (status) search.set("estado", status);
    search.set("pagina", String(nextPage));
    return `/admin/productos?${search}`;
  };

  return (
    <>
      <div className="admin-title-row">
        <div className="admin-page-heading"><p className="admin-eyebrow">RECOMENDACIONES</p><h1>Productos</h1><p>Organiza los recursos que quieres evaluar y recomendar.</p></div>
        <Link href="/admin/productos/nuevo" className="admin-button"><Plus size={17} aria-hidden="true" /> Nuevo producto</Link>
      </div>
      <p className="admin-notice">Los borradores son privados. Solo los productos que publiques aparecen en el catálogo público.</p>
      <section className="admin-list-panel admin-products-panel">
        <form className="admin-filter" action="/admin/productos">
          <div className="admin-search"><Search size={17} aria-hidden="true" /><label className="admin-visually-hidden" htmlFor="product-search">Buscar por nombre</label><input id="product-search" name="q" type="search" placeholder="Buscar por nombre" defaultValue={query} maxLength={120} /></div>
          <label className="admin-visually-hidden" htmlFor="product-status">Estado</label>
          <select id="product-status" name="estado" defaultValue={status}><option value="">Todos los estados</option>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          <button className="admin-button-secondary" type="submit">Filtrar</button>
        </form>
        {error ? <p className="admin-empty" role="alert">No se pudieron consultar los productos. Inténtalo nuevamente.</p>
          : products.length === 0 ? <div className="admin-empty"><p>{query || status || page > 1 ? "No hay productos para esta búsqueda." : "Todavía no hay productos en Supabase."}</p><Link href={query || status || page > 1 ? "/admin/productos" : "/admin/productos/nuevo"}>{query || status || page > 1 ? "Ver todos los productos" : "Crear el primer borrador"} →</Link></div>
            : <div className="admin-product-list">{products.map((product) => <Link className="admin-product-row" href={`/admin/productos/${product.id}`} key={product.id}>
              <span className="admin-product-name"><strong>{product.title}</strong><small>{product.category?.name || "Sin categoría"} · /{product.slug}</small></span>
              <span className={`admin-status admin-status-${product.status}`}>{labels[product.status] || product.status}</span>
              <span className="admin-product-date">Actualizado {new Intl.DateTimeFormat("es-CL", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(product.updated_at))}</span>
              <span aria-hidden="true" className="admin-product-arrow">→</span>
            </Link>)}</div>}
        {!error && count > pageSize && <div className="admin-pagination"><span>{count} productos</span><div>{page > 1 && <Link href={pageLink(page - 1)}>← Anterior</Link>}{page * pageSize < count && <Link href={pageLink(page + 1)}>Siguiente →</Link>}</div></div>}
      </section>
    </>
  );
}
