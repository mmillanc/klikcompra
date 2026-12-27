import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "../../../../lib/admin-auth";

const labels = { draft: "Borrador", published: "Publicada", archived: "Archivada" };

export default async function AdminComparisons() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("comparisons").select("id,title,slug,status,updated_at")
    .order("updated_at", { ascending: false }).limit(200);
  return <>
    <div className="admin-title-row"><div className="admin-page-heading"><p className="admin-eyebrow">AYUDA A ELEGIR</p><h1>Comparativas</h1><p>Contrasta recursos digitales sin inventar características ni resultados.</p></div>{!error && <Link href="/admin/comparativas/nueva" className="admin-button"><Plus size={17} aria-hidden="true" /> Nueva comparativa</Link>}</div>
    <p className="admin-notice">Los borradores son privados. Una comparativa necesita al menos dos productos publicados para aparecer en el sitio.</p>
    <section className="admin-list-panel admin-products-panel">
      {error ? <p className="admin-empty" role="alert">No se pudieron consultar las comparativas. Comprueba que la migración esté aplicada.</p> : data.length === 0 ? <div className="admin-empty"><p>Todavía no hay comparativas.</p><Link href="/admin/comparativas/nueva">Crear el primer borrador →</Link></div> : <div className="admin-product-list">{data.map((item) => <Link className="admin-product-row" href={`/admin/comparativas/${item.id}`} key={item.id}>
        <span className="admin-product-name"><strong>{item.title}</strong><small>/{item.slug}</small></span>
        <span className={`admin-status admin-status-${item.status}`}>{labels[item.status] || item.status}</span>
        <span className="admin-product-date">Actualizada {new Intl.DateTimeFormat("es-CL", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(item.updated_at))}</span><span aria-hidden="true" className="admin-product-arrow">→</span>
      </Link>)}</div>}
      {data?.length === 200 && <p className="admin-empty">Se muestran las 200 comparativas actualizadas más recientemente.</p>}
    </section>
  </>;
}
