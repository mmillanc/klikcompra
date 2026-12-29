import test from "node:test";
import assert from "node:assert/strict";
import { guidePublicationIssues, parseCategoryEdit, parseGuideDraft, storedCategoryDraft } from "../lib/validations/editorial.js";
import { assemblePublicCatalog } from "../lib/public-catalog-mapping.js";
import { legacyGuideImport } from "../lib/legacy-guides.js";
import { assemblePublicGuides } from "../lib/public-guides-mapping.js";
import { parseRichContent } from "../lib/rich-content.js";
import { categoryDraftSchemaMissing } from "../lib/category-drafts.js";
import { guides } from "../data/guides.js";

process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
const categoryId = "a37b9d71-1788-4422-987f-d5ef114b0a10";
const productId = "a37b9d71-1788-4422-987f-d5ef114b0a11";
const doc = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Contenido editorial verificable." }] }] };
const image = "https://example.supabase.co/storage/v1/object/public/catalog-images/guides/cover.png";

function form(values) {
  const result = new FormData();
  for (const [key, value] of Object.entries(values)) {
    for (const part of Array.isArray(value) ? value : [value]) result.append(key, part);
  }
  return result;
}

test("valida guías estructuradas y relaciones sin aceptar enlaces ni imágenes inseguras", () => {
  const base = { title: "Guía práctica", description: "Información útil.", content: JSON.stringify(doc), category_ids: [categoryId], product_ids: [productId] };
  const result = parseGuideDraft(form(base));
  assert.equal(result.success, true);
  assert.equal(result.data.slug, "guia-practica");
  assert.equal(parseGuideDraft(form({ ...base, category_ids: [categoryId, categoryId] })).success, false);
  assert.equal(parseGuideDraft(form({ ...base, product_ids: ["no-es-uuid"] })).success, false);
  assert.equal(parseGuideDraft(form({ ...base, content: "<script>malicioso</script>" })).success, false);
  assert.equal(parseGuideDraft(form({ ...base, image: "https://example.org/otra.png", image_alt: "Imagen" })).success, false);
  assert.equal(parseGuideDraft(form({ ...base, image, image_alt: "" })).success, false);
  assert.equal(parseGuideDraft(form({ ...base, image, image_alt: "Portada de guía" })).success, true);
});

test("publica solo guías con texto y categoría activa, sin reutilizar la URL de la guía actual", () => {
  const guide = { title: "Guía práctica", slug: "guia-practica", description: "Información útil.", content: doc, image, image_alt: "Portada" };
  assert.deepEqual(guidePublicationIssues(guide, [{ active: true }]), []);
  assert.ok(guidePublicationIssues({ ...guide, content: null }, [{ active: true }]).length);
  assert.ok(guidePublicationIssues(guide, [{ active: false }]).length);
  assert.ok(guidePublicationIssues({ ...guide, slug: "como-elegir-un-curso-online" }, [{ active: true }]).length);
  assert.ok(guidePublicationIssues({ ...guide, content: { type: "doc", content: {} } }, [{ active: true }]).length);
});

test("valida la edición de categorías e incluye categorías activas sin retirar los productos de ejemplo", () => {
  const input = { name: "Aprendizaje", slug: "aprendizaje", description: "", intro: JSON.stringify(doc), active: "on" };
  assert.equal(parseCategoryEdit(form(input)).success, true);
  assert.equal(parseCategoryEdit(form({ ...input, image, image_alt: "" })).success, false);
  const catalog = assemblePublicCatalog([], [{ name: "Aprendizaje", slug: "aprendizaje", description: "", topics: [] }]);
  assert.equal(catalog.isDemo, true);
  assert.ok(catalog.products.every((item) => item.status === "example"));
  assert.ok(catalog.categories.some((item) => item.slug === "aprendizaje"));
  const existingSlug = assemblePublicCatalog([], [{ name: "Negocios", slug: "negocios", description: "", topics: [], image: null }]);
  assert.equal(existingSlug.categories.find((item) => item.slug === "negocios").description, "");
  assert.equal(existingSlug.categories.find((item) => item.slug === "negocios").image, null);
});

test("solo acepta borradores de categoría completos y compatibles para publicar", () => {
  const input = form({ name: "Aprendizaje", slug: "aprendizaje", description: "Descripción", intro: JSON.stringify(doc), active: "on" });
  const saved = parseCategoryEdit(input).data;
  assert.deepEqual(storedCategoryDraft(saved), saved);
  assert.equal(storedCategoryDraft({ ...saved, active: "true" }), null);
  assert.equal(storedCategoryDraft({ ...saved, image: "https://example.org/externa.jpg" }), null);
  assert.equal(storedCategoryDraft({ ...saved, unknown: "dato" }), null);
  assert.equal(storedCategoryDraft({ ...saved, intro: { type: "invalid" } }), null);
  const { name, ...missing } = saved;
  assert.equal(storedCategoryDraft(missing), null);
});

test("solo conserva la edición anterior cuando falta la tabla, no ante errores de permisos o conexión", () => {
  assert.equal(categoryDraftSchemaMissing({ code: "PGRST205" }), true);
  assert.equal(categoryDraftSchemaMissing({ code: "42P01" }), true);
  assert.equal(categoryDraftSchemaMissing({ code: "42501" }), false);
  assert.equal(categoryDraftSchemaMissing({ message: "sin conexión" }), false);
  assert.equal(categoryDraftSchemaMissing(null), false);
});

test("la conversión de la guía conserva el texto y las cuatro relaciones originales", () => {
  const original = guides[0];
  const imported = legacyGuideImport(original.slug);
  assert.equal(imported.guide.slug, original.slug);
  assert.deepEqual(imported.categories.map((item) => item.slug), original.categorySlugs);
  assert.equal(parseRichContent(JSON.stringify(imported.guide.content)).success, true);
  const text = [];
  function collect(node) {
    if (node.type === "text") text.push(node.text);
    for (const child of node.content || []) collect(child);
  }
  collect(imported.guide.content);
  assert.deepEqual(text, original.sections.flatMap((section) => [section.title, ...(section.paragraphs || []), ...(section.items || [])]));
  assert.equal(legacyGuideImport("una-guia-inexistente"), null);
});

test("solo permite sustituir la guía existente con su copia y conserva las categorías al publicarla por primera vez", () => {
  const original = guides[0];
  const imported = legacyGuideImport(original.slug);
  const guide = { ...imported.guide, legacy_source_slug: original.slug, legacy_replaced_at: null };
  const categories = imported.categories.map((item) => ({ slug: item.slug, active: true }));
  assert.deepEqual(guidePublicationIssues(guide, categories), []);
  assert.ok(guidePublicationIssues(guide, categories.slice(0, 3)).length);
  assert.ok(guidePublicationIssues(guide, categories.map((item, index) => ({ ...item, active: index !== 0 }))).length);
  assert.deepEqual(guidePublicationIssues({ ...guide, legacy_replaced_at: "2026-12-10T00:00:00Z" }, categories.slice(0, 1)), []);
});

test("la guía original se mantiene durante el borrador y no reaparece después de retirarla", () => {
  const original = guides[0];
  const replacement = { slug: original.slug, title: "Versión publicada", status: "published" };
  assert.deepEqual(assemblePublicGuides([original], [], []), [original]);
  assert.deepEqual(assemblePublicGuides([original], [replacement], [original.slug]), [replacement]);
  assert.deepEqual(assemblePublicGuides([original], [replacement], []), [replacement]);
  assert.deepEqual(assemblePublicGuides([original], [], [original.slug]), []);
});
