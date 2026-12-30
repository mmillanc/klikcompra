import Link from "next/link";
import Image from "next/image";
import DeleteImageForm from "../../../../../components/admin/DeleteImageForm";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../lib/catalog-images";
import { imageVersion } from "../../../../../lib/image-deletion";
import { findImageReferences, isImageLibraryPath } from "../../../../../lib/image-usage";
import { deleteImage } from "../../image-actions";

const states = { draft: "Borrador", published: "Publicado", archived: "Archivado", active: "Activa", inactive: "Inactiva", private: "Privada" };

export default async function ImageUsage({ searchParams }) {
  const { supabase } = await requireAdmin();
  const { path } = await searchParams;
  let result = null;
  let version = null;
  let complete = false;
  if (isImageLibraryPath(path)) {
    [result, version] = await Promise.all([
      findImageReferences(supabase, path, { allowMissingOptional: false }).catch(() => null),
      imageVersion(supabase, path).catch(() => null),
    ]);
    complete = Boolean(result);
    if (!result) result = await findImageReferences(supabase, path).catch(() => null);
  }
  const url = version ? supabase.storage.from("catalog-images").getPublicUrl(path).data.publicUrl : null;

  return <>
    <p className="admin-back-link"><Link href="/admin/imagenes">← Volver a imágenes</Link></p>
    <div className="admin-page-heading"><p className="admin-eyebrow">REVISIÓN DE RECURSOS</p><h1>Referencias de imagen.</h1><p>{isImageLibraryPath(path) ? path : "Selecciona una imagen válida desde la biblioteca."}</p></div>
    <p className="admin-notice">Revisamos referencias guardadas en productos, categorías, guías, comparativas, notas y configuración, incluidos borradores. No se revisan cambios sin guardar, código ni sitios externos. Los resultados pueden cambiar incluso durante la eliminación.</p>
    {url && isCatalogImageUrl(url) && <Image className="admin-image-usage-preview" src={url} alt="Imagen seleccionada" width={480} height={320} unoptimized />}
    {isImageLibraryPath(path) && <section className="admin-list-panel admin-products-panel" aria-label="Referencias encontradas">
      {!result ? <p className="admin-empty" role="alert">No se pudo completar la revisión. Comprueba tu sesión e inténtalo nuevamente.</p>
        : result.total === 0 ? <p className="admin-empty">No se encontraron referencias en los registros revisados.</p>
          : <><p className="admin-image-usage-count">{result.total} {result.total === 1 ? "registro con referencias" : "registros con referencias"}</p>
            <ul className="admin-image-usage-list">{result.matches.map((item) => <li key={`${item.kind}-${item.href}`}>
              <Link href={item.href}><strong>{item.title}</strong></Link><span>{item.kind}{states[item.state] ? ` · ${states[item.state]}` : ""}</span>
            </li>)}</ul>
            {result.total > result.matches.length && <p className="admin-empty">Se muestran los primeros {result.matches.length} registros.</p>}</>}
    </section>}
    {isImageLibraryPath(path) && result && <section className="admin-editor-section admin-image-delete">
      <div className="admin-section-intro"><h2>Eliminar imagen</h2>
        <p>Esta acción es permanente. La revisión se repite al confirmar, pero no puede detectar todos los usos ni impedir cambios simultáneos.</p></div>
      {!complete ? <p className="admin-field-error" role="alert">No se pudieron revisar todas las fuentes necesarias. La eliminación no está disponible.</p>
        : result.total > 0 ? <p className="admin-field-hint">No se puede eliminar mientras existan referencias guardadas. Retíralas y vuelve a revisar.</p>
        : !version ? <p className="admin-field-error" role="alert">No se pudo verificar el archivo. Actualiza la página antes de intentarlo.</p>
          : <DeleteImageForm action={deleteImage.bind(null, path, version)} />}
    </section>}
  </>;
}
