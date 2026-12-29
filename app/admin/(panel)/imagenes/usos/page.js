import Link from "next/link";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { findImageReferences, isImageLibraryPath } from "../../../../../lib/image-usage";

const states = { draft: "Borrador", published: "Publicado", archived: "Archivado", active: "Activa", inactive: "Inactiva", private: "Privada" };

export default async function ImageUsage({ searchParams }) {
  const { supabase } = await requireAdmin();
  const { path } = await searchParams;
  let result = null;
  if (isImageLibraryPath(path)) {
    try {
      result = await findImageReferences(supabase, path);
    } catch {
      // Never present an incomplete search as an image without references.
    }
  }

  return <>
    <p className="admin-back-link"><Link href="/admin/imagenes">← Volver a imágenes</Link></p>
    <div className="admin-page-heading"><p className="admin-eyebrow">REVISIÓN DE RECURSOS</p><h1>Referencias de imagen.</h1><p>{isImageLibraryPath(path) ? path : "Selecciona una imagen válida desde la biblioteca."}</p></div>
    <p className="admin-notice">Revisamos referencias guardadas en productos, categorías, guías, comparativas, notas y configuración, incluidos borradores. No se revisan cambios sin guardar, código ni sitios externos; los resultados pueden cambiar. Esta revisión no elimina archivos ni garantiza que sea seguro eliminarlos.</p>
    {isImageLibraryPath(path) && <section className="admin-list-panel admin-products-panel" aria-label="Referencias encontradas">
      {!result ? <p className="admin-empty" role="alert">No se pudo completar la revisión. Comprueba tu sesión e inténtalo nuevamente.</p>
        : result.total === 0 ? <p className="admin-empty">No se encontraron referencias en los registros revisados.</p>
          : <><p className="admin-image-usage-count">{result.total} {result.total === 1 ? "registro con referencias" : "registros con referencias"}</p>
            <ul className="admin-image-usage-list">{result.matches.map((item) => <li key={`${item.kind}-${item.href}`}>
              <Link href={item.href}><strong>{item.title}</strong></Link><span>{item.kind}{states[item.state] ? ` · ${states[item.state]}` : ""}</span>
            </li>)}</ul>
            {result.total > result.matches.length && <p className="admin-empty">Se muestran los primeros {result.matches.length} registros.</p>}</>}
    </section>}
  </>;
}
