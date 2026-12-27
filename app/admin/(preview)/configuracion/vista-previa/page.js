import Link from "next/link";
import { notFound } from "next/navigation";
import Storefront from "../../../../../components/Storefront";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { getPublicCatalog } from "../../../../../lib/public-catalog";
import { getPublicGuides } from "../../../../../lib/public-guides";
import { settingsOrDefaults, siteSettingsAreSupported } from "../../../../../lib/validations/site-settings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function SettingsPreview() {
  const { supabase } = await requireAdmin();
  const [draft, catalog, guides] = await Promise.all([
    supabase.from("site_settings").select("content").eq("id", "draft").maybeSingle(),
    getPublicCatalog(),
    getPublicGuides(),
  ]);
  if (draft.error) throw new Error("No se pudo cargar la vista previa.");
  if (!draft.data) notFound();
  if (!siteSettingsAreSupported(draft.data.content)) throw new Error("El borrador contiene datos no compatibles.");
  return <>
    <div className="admin-preview-banner" role="status"><strong>Vista previa privada de la portada</strong><span>Se muestra el último borrador guardado con el catálogo público actual.</span><Link href="/admin/configuracion">Volver a configuración</Link></div>
    <Storefront categories={catalog.categories} products={catalog.products} guides={guides} settings={settingsOrDefaults(draft.data.content)} />
  </>;
}
