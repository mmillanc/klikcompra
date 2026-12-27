import Link from "next/link";
import { requireAdmin } from "../../../../lib/admin-auth";

const labels = { draft: "Borrador", published: "Publicado", archived: "Archivado" };
const number = new Intl.NumberFormat("es-CL");

export default async function AdminClicks() {
  const { supabase } = await requireAdmin();
  const [{ data, error }, capability] = await Promise.all([
    supabase.rpc("affiliate_click_report"),
    supabase.rpc("affiliate_click_tracking_enabled"),
  ]);

  return <>
    <div className="admin-page-heading"><p className="admin-eyebrow">MEDICIÓN DE AFILIADOS</p><h1>Clics en enlaces.</h1><p>Consulta qué recursos despiertan interés antes de que el visitante salga a la plataforma externa.</p></div>
    <p className="admin-notice">Son recuentos aproximados, no personas únicas ni compras. Pueden faltar clics o incluir actividad automatizada o manipulada. Se agrupan por producto y día UTC, sin guardar identificadores de visitantes.</p>
    {!error && (capability.error || capability.data !== true) && <p className="admin-error" role="alert">No se pudo comprobar que la medición esté habilitada. Revisa las migraciones antes de confiar en nuevos recuentos.</p>}
    <section className="admin-list-panel admin-products-panel" aria-label="Clics por producto">
      {error ? <p className="admin-empty" role="alert">No se pudieron consultar los clics. Comprueba que la migración esté aplicada.</p> : data.length === 0
        ? <p className="admin-empty">Todavía no hay clics registrados.</p>
        : <ul className="admin-click-list">{data.map((item) => <li className="admin-click-row" key={item.product_id}>
          <span className="admin-product-name"><Link href={`/admin/productos/${item.product_id}`}><strong>{item.title}</strong></Link><small>{labels[item.status] || item.status}</small></span>
          <dl className="admin-click-metrics">
            <div><dt>Últimos 30 días</dt><dd>{number.format(item.recent_clicks)}</dd></div>
            <div><dt>Total histórico</dt><dd>{number.format(item.total_clicks)}</dd></div>
            <div><dt>Último día (UTC)</dt><dd>{item.last_click_day}</dd></div>
          </dl>
        </li>)}</ul>}
      {data?.length === 200 && <p className="admin-empty">Se muestran los 200 productos con más clics.</p>}
    </section>
  </>;
}
