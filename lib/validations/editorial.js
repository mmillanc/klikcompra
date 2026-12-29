import { z } from "zod";
import { guides as exampleGuides } from "../../data/guides.js";
import { isCatalogImageUrl } from "../catalog-images.js";
import { MAX_CONTENT_LENGTH, parseRichContent } from "../rich-content.js";
import { categorySchema, slugFromName } from "./catalog.js";

const nullableText = (max) => z.string().trim().max(max).transform((value) => value || null);
const image = nullableText(2048).refine((value) => !value || isCatalogImageUrl(value), "Selecciona una imagen del catálogo.");
const richContent = z.string().max(MAX_CONTENT_LENGTH).transform((value, context) => {
  const parsed = parseRichContent(value);
  if (!parsed.success) {
    context.addIssue({ code: "custom", message: "El contenido contiene elementos o enlaces no permitidos." });
    return z.NEVER;
  }
  return parsed.data;
});
const slug = z.string().trim().min(1, "Escribe un identificador válido.").max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa letras minúsculas, números y guiones.");
const ids = z.array(z.string().uuid()).max(100).refine((values) => new Set(values).size === values.length, "No repitas elementos.");
const imageFields = {
  image, image_alt: nullableText(200), meta_title: nullableText(70), meta_description: nullableText(160),
};

const categoryEditSchema = categorySchema.extend({ ...imageFields, intro: richContent, active: z.boolean() })
  .superRefine((value, context) => {
    if (value.image && !value.image_alt) context.addIssue({ code: "custom", path: ["image_alt"], message: "Añade una descripción para la imagen." });
  });
const guideSchema = z.object({
  title: z.string().trim().min(1, "Escribe el título de la guía.").max(180), slug,
  description: z.string().trim().max(500), content: richContent, ...imageFields,
  category_ids: ids, product_ids: ids,
}).superRefine((value, context) => {
  if (value.image && !value.image_alt) context.addIssue({ code: "custom", path: ["image_alt"], message: "Añade una descripción para la imagen." });
});
const comparisonSchema = guideSchema.refine((value) => value.product_ids.length <= 8, {
  path: ["product_ids"], message: "Selecciona hasta ocho productos.",
});

const fields = ["title", "name", "slug", "description", "content", "intro", "image", "image_alt", "meta_title", "meta_description"];
export function editorialValues(formData) {
  const values = Object.fromEntries(fields.map((field) => {
    const value = formData.get(field);
    return [field, typeof value === "string" ? value.slice(0, field === "content" || field === "intro" ? 1000000 : 10001) : ""];
  }));
  values.active = formData.get("active") === "on";
  values.category_ids = formData.getAll("category_ids").filter((value) => typeof value === "string").slice(0, 101);
  values.product_ids = formData.getAll("product_ids").filter((value) => typeof value === "string").slice(0, 101);
  return values;
}

export function parseCategoryEdit(formData) {
  const values = editorialValues(formData);
  if (!values.slug) values.slug = slugFromName(values.name);
  return categoryEditSchema.safeParse(values);
}

export function storedCategoryDraft(content) {
  const keys = ["name", "slug", "description", "image", "image_alt", "intro", "meta_title", "meta_description", "active"];
  if (!content || typeof content !== "object" || Array.isArray(content)
    || Object.keys(content).length !== keys.length || keys.some((key) => !Object.hasOwn(content, key))
    || typeof content.active !== "boolean") return null;
  if (["name", "slug", "description"].some((key) => typeof content[key] !== "string")) return null;
  if (["image", "image_alt", "meta_title", "meta_description"].some((key) => content[key] !== null && typeof content[key] !== "string")) return null;
  if (content.intro !== null && (typeof content.intro !== "object" || Array.isArray(content.intro))) return null;
  const form = new FormData();
  for (const key of keys) {
    if (key === "active") {
      if (content.active) form.set(key, "on");
    } else if (key === "intro") {
      form.set(key, content.intro === null ? "" : JSON.stringify(content.intro));
    } else {
      form.set(key, content[key] ?? "");
    }
  }
  const result = parseCategoryEdit(form);
  return result.success ? result.data : null;
}

export function parseGuideDraft(formData) {
  const values = editorialValues(formData);
  if (!values.slug) values.slug = slugFromName(values.title);
  return guideSchema.safeParse(values);
}

export function parseComparisonDraft(formData) {
  const values = editorialValues(formData);
  if (!values.slug) values.slug = slugFromName(values.title);
  return comparisonSchema.safeParse(values);
}

export function hasEditorialText(node) {
  return Boolean(typeof node?.text === "string" && node.text.trim()) || (Array.isArray(node?.content) && node.content.some(hasEditorialText));
}

export function guidePublicationIssues(guide, categories) {
  const issues = [];
  if (!guide.title?.trim()) issues.push("Añade el título de la guía.");
  if (!guide.description?.trim()) issues.push("Añade una descripción breve.");
  if (!guide.slug?.trim()) issues.push("Añade un identificador para la URL.");
  const example = exampleGuides.find((item) => item.slug === guide.slug);
  if (example && guide.legacy_source_slug !== guide.slug) issues.push("El identificador coincide con una guía existente; elige otro.");
  if (example && guide.legacy_source_slug === guide.slug && !guide.legacy_replaced_at
    && example.categorySlugs.some((slug) => !categories.some((category) => category.slug === slug && category.active))) {
    issues.push("Para conservar las relaciones originales, selecciona y activa sus cuatro categorías antes de la primera publicación.");
  }
  if (!categories.some((category) => category.active)) issues.push("Relaciona la guía con al menos una categoría activa.");
  const content = guide.content ? parseRichContent(JSON.stringify(guide.content)) : { success: true, data: null };
  if (!content.success || !content.data || !hasEditorialText(content.data)) issues.push("Escribe contenido válido para la guía.");
  const formData = new FormData();
  for (const [key, value] of Object.entries(guide)) {
    if (key === "content") formData.set(key, value ? JSON.stringify(value) : "");
    else if (typeof value === "string") formData.set(key, value);
  }
  if (!parseGuideDraft(formData).success) issues.push("Revisa que el contenido, las imágenes y los datos de la guía sean válidos.");
  return issues;
}
