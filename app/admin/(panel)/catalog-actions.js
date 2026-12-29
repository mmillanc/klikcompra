"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../../../lib/admin-auth";
import { parseCategory, parseProductDraft, productFormValues } from "../../../lib/validations/catalog";
import { canTransition, publicationIssues } from "../../../lib/validations/publication";

function validationError(result) {
  return { message: "Revisa los campos indicados.", errors: result.error.flatten().fieldErrors };
}

function saveError(error) {
  if (error?.code === "23505") return { message: "Ya existe un registro con ese identificador. Prueba otro." };
  if (error?.code === "23503") return { message: "La categoría seleccionada ya no está disponible." };
  return { message: "No se pudieron guardar los cambios. Inténtalo nuevamente." };
}

export async function createCategory(_previousState, formData) {
  const { supabase } = await requireAdmin();
  const values = Object.fromEntries(["name", "slug", "description"].map((name) => {
    const value = formData.get(name);
    return [name, typeof value === "string" ? value.slice(0, 1001) : ""];
  }));
  const result = parseCategory(formData);
  if (!result.success) return { ...validationError(result), values };

  const { data, error } = await supabase.from("categories").insert({ ...result.data, active: false }).select("id").single();
  if (error || !data) return { ...saveError(error), values };
  revalidatePath("/admin/categorias");
  redirect(`/admin/categorias/${data.id}?creada=1`);
}

export async function createProduct(_previousState, formData) {
  const { supabase } = await requireAdmin();
  const result = parseProductDraft(formData);
  if (!result.success) return { ...validationError(result), values: productFormValues(formData) };

  const { data, error } = await supabase.from("products")
    .insert({ ...result.data, status: "draft" }).select("id").single();
  if (error) return { ...saveError(error), values: productFormValues(formData) };
  revalidatePath("/admin");
  revalidatePath("/admin/productos");
  redirect(`/admin/productos/${data.id}?guardado=1`);
}

export async function updateProduct(id, _previousState, formData) {
  const { supabase } = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { message: "Producto no válido." };
  const result = parseProductDraft(formData);
  if (!result.success) return { ...validationError(result), values: productFormValues(formData) };
  const revision = formData.get("revision");
  if (typeof revision !== "string" || !revision || revision.length > 100) return { message: "Recarga la página antes de guardar.", values: productFormValues(formData) };

  const { data, error } = await supabase.from("products")
    .update(result.data).eq("id", id).eq("status", "draft").eq("updated_at", revision).select("id").maybeSingle();
  if (error) return { ...saveError(error), values: productFormValues(formData) };
  if (!data) return { message: "El producto cambió o dejó de ser un borrador. Copia tus cambios antes de recargar la página.", values: productFormValues(formData) };
  revalidatePath("/admin/productos");
  revalidatePath(`/admin/productos/${id}`);
  redirect(`/admin/productos/${id}?guardado=1`);
}

export async function changeProductStatus(id, target) {
  const { supabase } = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success || !["draft", "published", "archived"].includes(target)) {
    redirect("/admin/productos");
  }
  const { data: product, error } = await supabase.from("products")
    .select("id, status, updated_at, title, slug, category_id, description, format, overview, audience, producer, sales_platform, affiliate_url, price_label, price_verified_on, access_details, payment_details, conditions, meta_title, meta_description, featured, image, image_alt, content, category:categories(slug, active)")
    .eq("id", id).maybeSingle();
  if (error || !product || !canTransition(product.status, target)) redirect(`/admin/productos/${id}?error=estado`);
  if (target === "published") {
    const issues = publicationIssues(product);
    if (issues.length) redirect(`/admin/productos/${id}?revision=1`);
  }
  const { data: updated, error: updateError } = await supabase.from("products")
    .update({ status: target }).eq("id", id).eq("status", product.status)
    .eq("updated_at", product.updated_at).select("id").maybeSingle();
  if (updateError || !updated) redirect(`/admin/productos/${id}?error=estado`);
  for (const path of ["/", "/categorias", "/buscar", "/sitemap.xml", `/productos/${product.slug}`, `/categorias/${product.category?.slug}`, "/admin", "/admin/productos", `/admin/productos/${id}`]) {
    revalidatePath(path);
  }
  revalidatePath("/guias/[slug]", "page");
  redirect(`/admin/productos/${id}?estado=${target}`);
}
