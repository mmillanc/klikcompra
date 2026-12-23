import { z } from "zod";
import { isCatalogImageUrl } from "../catalog-images.js";
import { MAX_CONTENT_LENGTH, parseRichContent } from "../rich-content.js";

export function slugFromName(value) {
  return typeof value === "string"
    ? value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    : "";
}

const slug = z.string().trim().min(1, "Escribe un identificador válido.")
  .max(120, "Usa como máximo 120 caracteres.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa letras minúsculas, números y guiones.");
const nullableText = (max) => z.string().trim().max(max, `Usa como máximo ${max} caracteres.`).transform((value) => value || null);
const httpsUrl = nullableText(2048).refine((value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}, "Escribe una URL HTTPS válida, sin credenciales.");
const optionalDate = nullableText(10).refine((value) => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, "Introduce una fecha válida.");

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Escribe el nombre de la categoría.").max(120),
  slug,
  description: z.string().trim().max(1000),
});

export const productDraftSchema = z.object({
  title: z.string().trim().min(1, "Escribe el nombre del producto.").max(180),
  slug,
  category_id: z.string().uuid("Selecciona una categoría válida."),
  description: z.string().trim().max(500),
  format: z.string().trim().max(100),
  overview: nullableText(10000),
  image: nullableText(2048).refine((value) => !value || isCatalogImageUrl(value), "Selecciona una imagen del catálogo."),
  image_alt: nullableText(200),
  content: z.string().max(MAX_CONTENT_LENGTH, "El contenido es demasiado extenso.").transform((value, context) => {
    const result = parseRichContent(value);
    if (!result.success) {
      context.addIssue({ code: "custom", message: "El contenido contiene elementos o enlaces no permitidos." });
      return z.NEVER;
    }
    return result.data;
  }),
  audience: nullableText(2000),
  producer: nullableText(200),
  sales_platform: nullableText(100),
  affiliate_url: httpsUrl,
  price_label: nullableText(200),
  price_verified_on: optionalDate,
  access_details: nullableText(2000),
  payment_details: nullableText(2000),
  conditions: nullableText(2000),
  meta_title: nullableText(70),
  meta_description: nullableText(160),
  featured: z.boolean(),
}).superRefine((value, context) => {
  if (value.image && !value.image_alt) context.addIssue({ code: "custom", path: ["image_alt"], message: "Añade una descripción para la portada." });
});

export function parseCategory(formData) {
  const name = formData.get("name");
  const inputSlug = formData.get("slug");
  return categorySchema.safeParse({
    name,
    slug: inputSlug === "" || inputSlug === null ? slugFromName(name) : inputSlug,
    description: formData.get("description") ?? "",
  });
}

const productFields = [
  "title", "slug", "category_id", "description", "format", "overview", "audience", "producer", "image", "image_alt", "content",
  "sales_platform", "affiliate_url", "price_label", "price_verified_on", "access_details",
  "payment_details", "conditions", "meta_title", "meta_description",
];

export function productFormValues(formData) {
  const values = Object.fromEntries(productFields.map((field) => {
    const value = formData.get(field);
    return [field, typeof value === "string" ? value.slice(0, field === "content" ? 1000000 : 10001) : ""];
  }));
  values.featured = formData.get("featured") === "on";
  return values;
}

export function parseProductDraft(formData) {
  const values = Object.fromEntries(productFields.map((field) => [field, formData.get(field) ?? ""]));
  if (values.slug === "") values.slug = slugFromName(values.title);
  values.featured = formData.get("featured") === "on";
  return productDraftSchema.safeParse(values);
}
