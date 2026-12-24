import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "../../../../lib/admin-auth";
import { guides as existingGuides } from "../../../../data/guides";
import { importExistingGuide } from "../editorial-actions";

const labels = { draft: "Borrador", published: "Publicada", archived: "Archivada" };

export default async function AdminGuides({ searchParams }) {
  const { supabase } = await requireAdmin();
  const [guides, legacy, query] = await Promise.all([
    supabase.from("guides").select("id,title,slug,status,updated_at").order("updated_at", { ascending: false }).limit(200),
    supabase.from("legacy_guide_migrations").select("slug,guide_id,replaced_at"),
    searchParams,
  ]);
  const { data, error } = guides;
  return <>
    <div className="admin-title-row"><div className="admin-page-heading"><p className="admin-eyebrow">CONTENIDO EDITORIAL</p><h1>Guías y artículos</h1><p>Prepara contenido útil para orientar las decisiones del visitante.</p></div><Link href="/admin/guias/nueva" className="admin-button"><Plus size={17} aria-hidden="true" /> Nueva guía</Link></div>
    <p className="admin-notice">Los borradores son privados. La guía actual sigue visible hasta publicar su versión administrable.</p>
    {query.importacion && <p className="admin-error" role="alert">{query.importacion === "conflicto" ? "Ya existe otra guía con esa URL. Revísala antes de importar; no se sobrescribió ningún contenido." : "No se pudo preparar la guía existente. Comprueba la migración e inténtalo nuevamente."}</p>}
    <section className="admin-list-panel admin-publication">
      <div><h2>Guía existente del sitio</h2><p>Puedes preparar una copia editable sin publicarla. Las categorías originales que falten se crearán inactivas; la URL actual se conservará.</p></div>
      {legacy.error ? <p className="admin-error" role="alert">No se pudo consultar la migración de la guía existente.</p> : existingGuides.map((example) => {
        const migration = legacy.data.find((item) => item.slug === example.slug);
        return <div className="admin-publication-actions" key={example.slug}>
          {migration?.guide_id ? <Link className="admin-button-secondary" href={`/admin/guias/${migration.guide_id}`}>Abrir guía existente</Link>
            : migration?.replaced_at ? <p>La guía migrada ya no existe; no se restaurará automáticamente la versión anterior.</p>
              : <form action={importExistingGuide.bind(null, example.slug)}><button type="submit" className="admin-button-secondary">Preparar borrador de la guía existente</button></form>}
        </div>;
      })}
    </section>
    <section className="admin-list-panel admin-products-panel">
      {error ? <p className="admin-empty" role="alert">No se pudieron consultar las guías.</p> : data.length === 0 ? <div className="admin-empty"><p>Todavía no hay guías en Supabase.</p><Link href="/admin/guias/nueva">Crear el primer borrador →</Link></div> : <div className="admin-product-list">{data.map((guide) => <Link className="admin-product-row" href={`/admin/guias/${guide.id}`} key={guide.id}>
        <span className="admin-product-name"><strong>{guide.title}</strong><small>/{guide.slug}</small></span>
        <span className={`admin-status admin-status-${guide.status}`}>{labels[guide.status] || guide.status}</span>
        <span className="admin-product-date">Actualizada {new Intl.DateTimeFormat("es-CL", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(guide.updated_at))}</span><span aria-hidden="true" className="admin-product-arrow">→</span>
      </Link>)}</div>}
      {data?.length === 200 && <p className="admin-empty">Se muestran las 200 guías actualizadas más recientemente.</p>}
    </section>
  </>;
}
