import { changeComparisonStatus } from "../../app/admin/(panel)/comparison-actions";

function Button({ item, target, label, primary = false }) {
  return <form action={changeComparisonStatus.bind(null, item.id, target, item.updated_at)}><button type="submit" className={primary ? "admin-button" : "admin-button-secondary"}>{label}</button></form>;
}

export default function ComparisonStatusActions({ item, publiclyVisible }) {
  return <section className="admin-list-panel admin-publication">
    <div><h2>Estado de publicación</h2><p>{item.status === "draft" ? "Se publicará únicamente la última versión guardada. Revisa los cambios pendientes antes de continuar." : item.status === "published" ? "Para editar esta comparativa, retírala a borrador. Dejará de aparecer públicamente hasta volver a publicarla." : "La comparativa está archivada y no aparece en el sitio público."}</p></div>
    <div className="admin-publication-actions">
      {item.status === "draft" && <Button item={item} target="published" label="Publicar comparativa" primary />}
      {item.status !== "draft" && <Button item={item} target="draft" label={item.status === "published" ? "Retirar a borrador" : "Recuperar borrador"} primary />}
      {item.status !== "archived" && <Button item={item} target="archived" label="Archivar comparativa" />}
      {item.status === "published" && publiclyVisible && <a className="admin-button-secondary" href={`/comparativas/${item.slug}`} target="_blank" rel="noopener noreferrer">Ver comparativa pública ↗</a>}
    </div>
  </section>;
}
