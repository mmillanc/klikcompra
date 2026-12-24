import { changeGuideStatus } from "../../app/admin/(panel)/editorial-actions";

function Button({ id, target, label, primary = false }) {
  return <form action={changeGuideStatus.bind(null, id, target)}><button type="submit" className={primary ? "admin-button" : "admin-button-secondary"}>{label}</button></form>;
}

export default function GuideStatusActions({ guide }) {
  return <section className="admin-list-panel admin-publication">
    <div><h2>Estado de publicación</h2><p>{guide.status === "draft" ? "Se publicará únicamente la última versión guardada. Revisa los cambios pendientes antes de continuar." : guide.status === "published" ? "Para editar esta guía, retírala a borrador. Dejará de aparecer públicamente hasta volver a publicarla." : "La guía está archivada y no aparece en el sitio público."}</p></div>
    <div className="admin-publication-actions">
      {guide.status === "draft" && <Button id={guide.id} target="published" label="Publicar guía" primary />}
      {guide.status !== "draft" && <Button id={guide.id} target="draft" label={guide.status === "published" ? "Retirar a borrador" : "Recuperar borrador"} primary />}
      {guide.status !== "archived" && <Button id={guide.id} target="archived" label="Archivar guía" />}
      {guide.status === "published" && <a className="admin-button-secondary" href={`/guias/${guide.slug}`} target="_blank" rel="noopener noreferrer">Ver guía pública ↗</a>}
    </div>
  </section>;
}
