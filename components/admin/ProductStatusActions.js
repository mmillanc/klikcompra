import { changeProductStatus } from "../../app/admin/(panel)/catalog-actions";

function StatusButton({ id, target, label, primary = false }) {
  return <form action={changeProductStatus.bind(null, id, target)}>
    <button type="submit" className={primary ? "admin-button" : "admin-button-secondary"}>{label}</button>
  </form>;
}

export default function ProductStatusActions({ product }) {
  return <section className="admin-list-panel admin-publication">
    <div><h2>Estado de publicación</h2>
      <p>{product.status === "draft" ? "Se publicará únicamente la última versión guardada. Guarda y revisa cualquier cambio pendiente antes de continuar."
        : product.status === "published" ? "Para modificar esta ficha, retírala a borrador. Dejará de mostrarse públicamente hasta que la publiques otra vez."
          : "Este producto está archivado y no aparece en el catálogo público."}</p>
    </div>
    <div className="admin-publication-actions">
      {product.status === "draft" && <StatusButton id={product.id} target="published" label="Publicar producto" primary />}
      {product.status !== "draft" && <StatusButton id={product.id} target="draft" label={product.status === "published" ? "Retirar a borrador" : "Recuperar borrador"} primary />}
      {product.status !== "archived" && <StatusButton id={product.id} target="archived" label="Archivar producto" />}
      {product.status === "published" && <a className="admin-button-secondary" href={`/productos/${product.slug}`} target="_blank" rel="noopener noreferrer">Ver ficha pública ↗</a>}
    </div>
  </section>;
}
