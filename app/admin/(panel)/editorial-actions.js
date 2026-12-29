"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../../../lib/admin-auth";
import { editorialValues, guidePublicationIssues, parseCategoryEdit, parseGuideDraft, storedCategoryDraft } from "../../../lib/validations/editorial";
import { canTransition } from "../../../lib/validations/publication";
import { legacyGuideImport } from "../../../lib/legacy-guides";
import { isCatalogImageUrl } from "../../../lib/catalog-images";
import { categoryDraftSchemaMissing } from "../../../lib/category-drafts";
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

const revision = z.iso.datetime({ offset: true });

export async function updateCategoryBeforeMigration(id, _previousState, formData) {
  const { supabase } = await requireAdmin();
  const values = editorialValues(formData);
  const categoryRevision = formData.get("category_revision");
  if (!z.string().uuid().safeParse(id).success || !revision.safeParse(categoryRevision).success) {
    return { message: "No se pudo verificar la versión. Copia tus cambios y recarga la página.", values };
  }
  const result = parseCategoryEdit(formData);
  if (!result.success) return formError(result.error, values);
  const availability = await supabase.from("category_drafts").select("category_id").limit(1);
  if (!categoryDraftSchemaMissing(availability.error)) {
    return { message: availability.error ? "No se pudo comprobar el estado del editor. Inténtalo nuevamente."
      : "El editor ahora utiliza borradores. Copia tus cambios y recarga la página.", values };
  }
  const { data: category, error: readError } = await supabase.from("categories")
    .select("image,intro,updated_at").eq("id", id).maybeSingle();
  if (readError || !category) return { message: "No se pudo consultar la categoría.", values };
  if (category.updated_at !== categoryRevision) return { message: "La categoría cambió. Copia tus cambios antes de recargar.", values };
  if ((category.image && !isCatalogImageUrl(category.image))
    || (category.intro && !parseRichContent(JSON.stringify(category.intro)).success)) {
    return { message: "La categoría contiene datos que este editor no admite. No se modificó.", values };
  }
  const { data, error } = await supabase.from("categories").update(result.data)
    .eq("id", id).eq("updated_at", categoryRevision).select("id").maybeSingle();
  if (error) return saveError(error, values);
  if (!data) return { message: "La categoría cambió. Copia tus cambios antes de recargar.", values };
  revalidatePath("/", "layout");
  redirect(`/admin/categorias/${id}?guardada=1`);
}

export async function saveCategoryDraft(id, _previousState, formData) {
  const { supabase } = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { message: "Categoría no válida." };
  const values = editorialValues(formData);
  const categoryRevision = formData.get("category_revision");
  const draftRevision = formData.get("draft_revision");
  if (!revision.safeParse(categoryRevision).success || (draftRevision !== "" && !revision.safeParse(draftRevision).success)) {
    return { message: "No se pudo verificar la versión. Copia tus cambios y recarga la página.", values };
  }
  const result = parseCategoryEdit(formData);
  if (!result.success) return formError(result.error, values);
  const [category, draft] = await Promise.all([
    supabase.from("categories").select("image,intro,updated_at").eq("id", id).maybeSingle(),
    supabase.from("category_drafts").select("content,updated_at").eq("category_id", id).maybeSingle(),
  ]);
  if (category.error || draft.error || !category.data) {
    return { message: "No se pudo consultar la categoría. Comprueba que la migración esté aplicada.", values };
  }
  if (category.data.updated_at !== categoryRevision || (draft.data?.updated_at || "") !== draftRevision) {
    return { message: "La categoría o el borrador cambió en otra pestaña. Copia tus cambios antes de recargar.", values };
  }
  if ((category.data.image && !isCatalogImageUrl(category.data.image))
    || (category.data.intro && !parseRichContent(JSON.stringify(category.data.intro)).success)
    || (draft.data && !storedCategoryDraft(draft.data.content))) {
    return { message: "La categoría o el borrador contienen datos que este editor no admite. No se modificaron.", values };
  }
  const { error } = await supabase.rpc("save_category_draft", {
    p_category_id: id, p_category_revision: categoryRevision, p_draft_revision: draftRevision || null, p_content: result.data,
  });
  if (error) return {
    message: error.code === "P0001" || error.code === "23505"
      ? "La categoría o el borrador cambió en otra pestaña. Copia tus cambios antes de recargar."
      : "No se pudo guardar el borrador. Comprueba que la migración esté aplicada.",
    values,
  };
  revalidatePath("/admin/categorias");
  redirect(`/admin/categorias/${id}?guardada=1`);
}

export async function publishCategoryDraft(id, formData) {
  const { supabase } = await requireAdmin();
  const categoryRevision = formData.get("category_revision");
  const draftRevision = formData.get("draft_revision");
  if (!z.string().uuid().safeParse(id).success || !revision.safeParse(categoryRevision).success || !revision.safeParse(draftRevision).success) {
    redirect("/admin/categorias");
  }
  const [category, draft] = await Promise.all([
    supabase.from("categories").select("id,updated_at").eq("id", id).maybeSingle(),
    supabase.from("category_drafts").select("content,base_updated_at,updated_at,dirty").eq("category_id", id).maybeSingle(),
  ]);
  if (category.error || draft.error || !category.data || !draft.data || category.data.updated_at !== categoryRevision
    || draft.data.updated_at !== draftRevision || draft.data.base_updated_at !== categoryRevision
    || !draft.data.dirty || !storedCategoryDraft(draft.data.content)) {
    redirect(`/admin/categorias/${id}?error=publicacion`);
  }
  const { error } = await supabase.rpc("publish_category_draft", {
    p_category_id: id, p_category_revision: categoryRevision, p_draft_revision: draftRevision,
  });
  if (error) redirect(`/admin/categorias/${id}?error=${error.code === "23505" ? "identificador" : "publicacion"}`);
  revalidatePath("/", "layout");
  redirect(`/admin/categorias/${id}?publicada=1`);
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
