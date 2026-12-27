import SiteSettingsForm from "../../../../components/admin/SiteSettingsForm";
import { requireAdmin } from "../../../../lib/admin-auth";
import { settingsOrDefaults, siteSettingsAreSupported } from "../../../../lib/validations/site-settings";
import { publishSiteSettings, saveSiteSettings } from "../settings-actions";

export default async function AdminSettings({ searchParams }) {
  const { supabase } = await requireAdmin();
  const [draft, published, query] = await Promise.all([
    supabase.from("site_settings").select("content,updated_at").eq("id", "draft").maybeSingle(),
    supabase.from("site_settings").select("content,updated_at").eq("id", "published").maybeSingle(),
    searchParams,
  ]);
  if (draft.error || published.error) return <p className="admin-error" role="alert">No se pudo cargar la configuración. Comprueba que la migración esté aplicada.</p>;
  const current = draft.data || published.data;
  const supported = !current || siteSettingsAreSupported(current.content);
  return <>
    <div className="admin-page-heading"><p className="admin-eyebrow">AJUSTES DEL SITIO</p><h1>Configuración</h1><p>Edita la portada, sus metadatos y el contacto público.</p></div>
    <p className="admin-notice">Los cambios se guardan como borrador privado. La web solo cambia cuando publiques la última versión guardada.</p>
    {query.publicada === "1" && <p className="admin-notice" role="status">La configuración guardada está publicada.</p>}
    {query.error === "publicacion" && <p className="admin-error" role="alert">No se pudo publicar. El borrador puede haber cambiado; recarga y vuelve a revisarlo.</p>}
    {draft.data && supported && <section className="admin-list-panel admin-publication">
      <div><h2>Publicación</h2><p>Solo se publica el último borrador guardado; los cambios pendientes del formulario no se incluyen.</p></div>
      <form action={publishSiteSettings}><input type="hidden" name="revision" value={draft.data.updated_at} /><button type="submit" className="admin-button">Publicar configuración guardada</button></form>
    </section>}
    {!supported
      ? <p className="admin-error" role="alert">La configuración contiene datos que este editor no admite. No se ha modificado.</p>
      : <SiteSettingsForm action={saveSiteSettings} settings={settingsOrDefaults(current?.content)} revision={draft.data?.updated_at || ""} saved={query.guardada === "1"} hasDraft={Boolean(draft.data)} />}
  </>;
}
