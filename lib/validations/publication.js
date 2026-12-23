import { products as examples } from "../../data/catalog.js";
import { parseProductDraft } from "./catalog.js";

const transitions = {
  draft: ["published", "archived"],
  published: ["draft", "archived"],
  archived: ["draft"],
};

export function canTransition(from, to) {
  return Object.hasOwn(transitions, from) && transitions[from].includes(to);
}

export function publicationIssues(product) {
  const issues = [];
  if (!product.category?.active) issues.push("Selecciona una categoría activa.");
  if (!product.slug?.trim()) issues.push("Añade un identificador para la URL.");
  if (examples.some((example) => example.slug === product.slug)) issues.push("El identificador coincide con un producto de ejemplo; elige otro.");
  if (!product.title?.trim()) issues.push("Añade el nombre del recurso.");
  if (!product.description?.trim()) issues.push("Añade una descripción breve.");
  if (!product.format?.trim()) issues.push("Indica el formato del recurso.");
  if (!product.image || !product.image_alt?.trim()) issues.push("Añade una portada con su descripción.");
  if (!product.affiliate_url?.trim()) issues.push("Añade el enlace HTTPS de afiliado.");
  if (product.price_label?.trim() && !product.price_verified_on) issues.push("Indica la fecha de verificación del precio o deja el precio vacío.");

  const form = new FormData();
  for (const [key, value] of Object.entries(product)) {
    if (key === "content") form.set(key, value ? JSON.stringify(value) : "");
    else if (key === "featured") {
      if (value) form.set(key, "on");
    } else if (typeof value === "string") form.set(key, value);
  }
  if (!parseProductDraft(form).success) issues.push("Revisa que el enlace, la portada y el contenido de la ficha sean válidos.");
  return issues;
}
