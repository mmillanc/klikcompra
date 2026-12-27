import { parseRichContent } from "../rich-content.js";
import { hasEditorialText, parseComparisonDraft } from "./editorial.js";

export function comparisonPublicationIssues(comparison, categories, products) {
  const issues = [];
  if (!comparison.title?.trim()) issues.push("Añade el título de la comparativa.");
  if (!comparison.description?.trim()) issues.push("Añade una descripción breve.");
  if (!comparison.slug?.trim()) issues.push("Añade un identificador para la URL.");
  if (!categories.some((category) => category?.active)) issues.push("Relaciona la comparativa con al menos una categoría activa.");
  if (products.length < 2) issues.push("Selecciona al menos dos productos.");
  if (products.some((product) => !product || product.status !== "published" || !product.category?.active)) {
    issues.push("Todos los productos seleccionados deben estar publicados en categorías activas.");
  }
  const content = comparison.content ? parseRichContent(JSON.stringify(comparison.content)) : { success: true, data: null };
  if (!content.success || !content.data || !hasEditorialText(content.data)) issues.push("Escribe contenido válido para la comparativa.");
  const form = new FormData();
  for (const [key, value] of Object.entries(comparison)) {
    if (key === "content") form.set(key, value ? JSON.stringify(value) : "");
    else if (typeof value === "string") form.set(key, value);
  }
  for (const id of comparison.category_ids || []) form.append("category_ids", id);
  for (const id of comparison.product_ids || []) form.append("product_ids", id);
  if (!parseComparisonDraft(form).success) issues.push("Revisa que los datos, las imágenes y los productos seleccionados sean válidos.");
  return issues;
}
