import ImageLibraryManager from "../../../../components/admin/ImageLibraryManager";
import { requireAdmin } from "../../../../lib/admin-auth";

export default async function AdminImages() {
  await requireAdmin();
  return <>
    <div className="admin-page-heading"><p className="admin-eyebrow">RECURSOS GRÁFICOS</p><h1>Imágenes</h1><p>Consulta y sube imágenes para reutilizarlas en tus publicaciones.</p></div>
    <p className="admin-notice">El almacenamiento es público incluso cuando una ficha es borrador. No subas archivos privados. La descripción se añade al usar cada imagen.</p>
    <section className="admin-editor-section admin-image-library-panel"><ImageLibraryManager /></section>
    <p className="admin-field-hint">Puedes revisar referencias guardadas de cada imagen. La biblioteca no elimina archivos; la revisión no detecta usos externos ni cambios sin guardar.</p>
  </>;
}
