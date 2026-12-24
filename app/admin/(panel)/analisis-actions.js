"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../../../lib/admin-auth";
import { canEditProductAnalysis, mergeEditorialEvaluation } from "../../../lib/editorial-analysis";
import { analysisFormValues, parseProductAnalysis } from "../../../lib/validations/analysis";

export async function saveProductAnalysis(id, _previousState, formData) {
  const { supabase } = await requireAdmin();
  const values = analysisFormValues(formData);
  if (!z.string().uuid().safeParse(id).success) return { message: "Producto no válido.", values };
  const revision = formData.get("revision");
  if (typeof revision !== "string" || !revision || revision.length > 100) return { message: "Recarga la página antes de guardar.", values };
  const result = parseProductAnalysis(formData);
  if (!result.success) return { message: "Revisa los campos indicados.", errors: result.error.flatten().fieldErrors, values };

  const { data: product, error } = await supabase.from("products")
    .select("id,slug,status,updated_at,benefits,audience,evaluation").eq("id", id).maybeSingle();
  if (error || !product) return { message: "No se pudo consultar el producto.", values };
  if (product.status !== "draft" || product.updated_at !== revision) {
    return { message: "La ficha cambió o dejó de ser un borrador. Copia tus cambios antes de recargar la página.", values };
  }
  if (!canEditProductAnalysis(product)) return { message: "El análisis contiene datos que este editor todavía no admite. No se modificó el producto.", values };

  const { data: updated, error: updateError } = await supabase.from("products").update({
    benefits: result.data.benefits,
    audience: result.data.audience,
    evaluation: mergeEditorialEvaluation(product.evaluation, result.data),
  }).eq("id", id).eq("status", "draft").eq("updated_at", revision).select("id").maybeSingle();
  if (updateError || !updated) return { message: "No se pudo guardar el análisis. La ficha puede haber cambiado; copia tus cambios antes de recargar.", values };
  revalidatePath(`/admin/analisis/${id}`);
  revalidatePath(`/admin/productos/${id}`);
  revalidatePath(`/productos/${product.slug}`);
  redirect(`/admin/analisis/${id}?guardado=1`);
}
