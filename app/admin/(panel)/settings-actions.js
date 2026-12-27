"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "../../../lib/admin-auth";
import { parseSiteSettings, settingsFormValues, siteSettingsAreSupported, siteSettingsSchema } from "../../../lib/validations/site-settings";
import { defaultSiteSettings } from "../../../data/site-settings";

export async function saveSiteSettings(_previousState, formData) {
  const { supabase } = await requireAdmin();
  const values = settingsFormValues(formData);
  const result = parseSiteSettings(formData);
  if (!result.success) return { message: "Revisa los campos indicados.", errors: result.error.flatten().fieldErrors, values };
  const revision = formData.get("revision");
  if (typeof revision !== "string" || revision.length > 100) return { message: "Recarga la página antes de guardar.", values };
  const current = await supabase.from("site_settings").select("content,updated_at").eq("id", "draft").maybeSingle();
  if (current.error) return { message: "No se pudo consultar el borrador de configuración.", values };
  if ((current.data?.updated_at || "") !== revision) return { message: "El borrador cambió. Copia tus cambios antes de recargar.", values };
  if (current.data && !siteSettingsAreSupported(current.data.content)) return { message: "El borrador contiene datos que este editor no admite. No se modificó.", values };

  const request = current.data
    ? supabase.from("site_settings").update({ content: result.data }).eq("id", "draft").eq("updated_at", revision)
    : supabase.from("site_settings").insert({ id: "draft", content: result.data });
  const { data, error } = await request.select("id").maybeSingle();
  if (error || !data) return { message: "No se pudo guardar el borrador. Si otra pestaña lo modificó, copia tus cambios antes de recargar.", values };
  revalidatePath("/admin/configuracion");
  redirect("/admin/configuracion?guardada=1");
}

export async function publishSiteSettings(formData) {
  const { supabase } = await requireAdmin();
  const revision = formData.get("revision");
  if (typeof revision !== "string" || !revision || revision.length > 100) redirect("/admin/configuracion?error=publicacion");
  const { data, error } = await supabase.from("site_settings").select("content,updated_at").eq("id", "draft").maybeSingle();
  if (error || !data || data.updated_at !== revision || !siteSettingsAreSupported(data.content)
    || !siteSettingsSchema.safeParse({ ...defaultSiteSettings, ...data.content }).success) redirect("/admin/configuracion?error=publicacion");
  const published = await supabase.rpc("publish_site_settings", { p_revision: revision });
  if (published.error) redirect("/admin/configuracion?error=publicacion");
  revalidatePath("/", "layout");
  redirect("/admin/configuracion?publicada=1");
}
