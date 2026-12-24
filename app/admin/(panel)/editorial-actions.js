"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../../../lib/admin-auth";
import { editorialValues, guidePublicationIssues, parseCategoryEdit, parseGuideDraft } from "../../../lib/validations/editorial";
import { canTransition } from "../../../lib/validations/publication";
import { legacyGuideImport } from "../../../lib/legacy-guides";
import { parseRichContent } from "../../../lib/rich-content";

function formError(error, values) {
  return { message: "Revisa los campos indicados.", errors: error.flatten().fieldErrors, values };
}

function saveError(error, values) {
  const message = error?.code === "23505" ? "Ya existe un registro con ese identificador."
    : error?.code === "23503" ? "Una categoría o producto seleccionado ya no está disponible."
      : "No se pudieron guardar los cambios. Comprueba la ficha e inténtalo nuevamente.";
  return { message, values };
}

export async function updateCategory(id, _previousState, formData) {
  const { supabase } = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { message: "Categoría no válida." };
  const values = editorialValues(formData);
  const result = parseCategoryEdit(formData);
  if (!result.success) return formError(result.error, values);
  const { data, error } = await supabase.from("categories").update(result.data).eq("id", id).select("id").maybeSingle();
  if (error || !data) return saveError(error, values);
  revalidatePath("/", "layout");
  redirect(`/admin/categorias/${id}?guardada=1`);
}

export async function saveGuide(id, _previousState, formData) {
  const { supabase } = await requireAdmin();
  if (id !== null && !z.string().uuid().safeParse(id).success) return { message: "Guía no válida." };
  const values = editorialValues(formData);
  const result = parseGuideDraft(formData);
  if (!result.success) return formError(result.error, values);
  const { category_ids, product_ids, ...guide } = result.data;
  const { data, error } = await supabase.rpc("save_guide_draft", {
    p_id: id, p_values: guide, p_categories: category_ids, p_products: product_ids,
  });
  if (error || !data) return saveError(error, values);
  revalidatePath("/admin/guias");
  redirect(`/admin/guias/${data}?guardada=1`);
}

export async function importExistingGuide(slug) {
  const { supabase } = await requireAdmin();
  const input = legacyGuideImport(slug);
  if (!input || !parseRichContent(JSON.stringify(input.guide.content)).success) redirect("/admin/guias?importacion=error");
  const { data, error } = await supabase.rpc("import_existing_guide", { p_guide: input.guide, p_categories: input.categories });
  if (error || !data) redirect(`/admin/guias?importacion=${error?.code === "23505" ? "conflicto" : "error"}`);
  revalidatePath("/admin/guias");
  redirect(`/admin/guias/${data}?importada=1`);
}

export async function changeGuideStatus(id, target) {
  const { supabase } = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success || !["draft", "published", "archived"].includes(target)) redirect("/admin/guias");
  const [{ data: guide, error }, relations, legacy] = await Promise.all([
    supabase.from("guides").select("id,title,slug,description,content,image,image_alt,meta_title,meta_description,status,updated_at,published_at").eq("id", id).maybeSingle(),
    supabase.from("guide_categories").select("category:categories(slug,active)").eq("guide_id", id),
    supabase.from("legacy_guide_migrations").select("slug,replaced_at").eq("guide_id", id).maybeSingle(),
  ]);
  if (error || relations.error || legacy.error || !guide || !canTransition(guide.status, target)) redirect(`/admin/guias/${id}?error=estado`);
  if (legacy.data) Object.assign(guide, { legacy_source_slug: legacy.data.slug, legacy_replaced_at: legacy.data.replaced_at });
  if (target === "published" && guidePublicationIssues(guide, relations.data.map((item) => item.category).filter(Boolean)).length) {
    redirect(`/admin/guias/${id}?revision=1`);
  }
  const values = { status: target };
  if (target === "published" && !guide.published_at && !legacy.data) values.published_at = new Date().toISOString();
  const { data: updated, error: updateError } = await supabase.from("guides")
    .update(values).eq("id", id).eq("status", guide.status).eq("updated_at", guide.updated_at).select("id").maybeSingle();
  if (updateError || !updated) redirect(`/admin/guias/${id}?error=estado`);
  revalidatePath("/", "layout");
  redirect(`/admin/guias/${id}?estado=${target}`);
}
