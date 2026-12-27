"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../../../lib/admin-auth";
import { comparisonPublicationIssues } from "../../../lib/validations/comparisons";
import { editorialValues, parseComparisonDraft } from "../../../lib/validations/editorial";
import { canTransition } from "../../../lib/validations/publication";

const uuid = z.string().uuid();
const revision = z.iso.datetime({ offset: true });

export async function saveComparison(id, _previousState, formData) {
  const { supabase } = await requireAdmin();
  if (id !== null && !uuid.safeParse(id).success) return { message: "Comparativa no válida." };
  const values = editorialValues(formData);
  const updatedAt = formData.get("updated_at");
  if (id && !revision.safeParse(updatedAt).success) return { message: "No se pudo verificar la versión. Copia tus cambios y recarga la página.", values };
  const result = parseComparisonDraft(formData);
  if (!result.success) return { message: "Revisa los campos indicados.", errors: result.error.flatten().fieldErrors, values };
  const { category_ids, product_ids, ...comparison } = result.data;
  const { data, error } = await supabase.rpc("save_comparison_draft", {
    p_id: id, p_expected_updated_at: id ? updatedAt : null,
    p_values: comparison, p_categories: category_ids, p_products: product_ids,
  });
  if (error || !data) {
    const message = error?.code === "P0001" ? "El borrador cambió en otra pestaña o ya no está en borrador. Copia tus cambios y recarga la página."
      : error?.code === "23505" ? "Ya existe una comparativa con ese identificador."
        : error?.code === "23503" ? "Una categoría o producto seleccionado ya no está disponible."
          : "No se pudo guardar la comparativa. Comprueba la ficha e inténtalo nuevamente.";
    return { message, values };
  }
  revalidatePath("/admin/comparativas");
  redirect(`/admin/comparativas/${data}?guardada=1`);
}

export async function changeComparisonStatus(id, target, expectedUpdatedAt) {
  const { supabase } = await requireAdmin();
  if (!uuid.safeParse(id).success || !revision.safeParse(expectedUpdatedAt).success || !["draft", "published", "archived"].includes(target)) {
    redirect("/admin/comparativas");
  }
  const [comparison, categoryLinks, productLinks] = await Promise.all([
    supabase.from("comparisons").select("id,title,slug,description,content,image,image_alt,meta_title,meta_description,status,updated_at,published_at")
      .eq("id", id).eq("updated_at", expectedUpdatedAt).maybeSingle(),
    supabase.from("comparison_categories").select("category_id,category:categories(slug,active)").eq("comparison_id", id),
    supabase.from("comparison_products").select("product_id,product:products(status,category:categories(active))").eq("comparison_id", id),
  ]);
  if (comparison.error || categoryLinks.error || productLinks.error || !comparison.data || !canTransition(comparison.data.status, target)) {
    redirect(`/admin/comparativas/${id}?error=estado`);
  }
  const item = {
    ...comparison.data,
    category_ids: categoryLinks.data.map((link) => link.category_id),
    product_ids: productLinks.data.map((link) => link.product_id),
  };
  if (target === "published" && comparisonPublicationIssues(item, categoryLinks.data.map((link) => link.category), productLinks.data.map((link) => link.product)).length) {
    redirect(`/admin/comparativas/${id}?revision=1`);
  }
  const values = { status: target };
  if (target === "published" && !item.published_at) values.published_at = new Date().toISOString();
  const { data: updated, error } = await supabase.from("comparisons").update(values)
    .eq("id", id).eq("status", item.status).eq("updated_at", expectedUpdatedAt).select("id").maybeSingle();
  if (error || !updated) redirect(`/admin/comparativas/${id}?error=estado`);
  revalidatePath("/", "layout");
  redirect(`/admin/comparativas/${id}?estado=${target}`);
}
