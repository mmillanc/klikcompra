import test from "node:test";
import assert from "node:assert/strict";
import { comparisonProduct, publicComparisons } from "../lib/public-comparisons-mapping.js";
import { comparisonPublicationIssues } from "../lib/validations/comparisons.js";
import { parseComparisonDraft } from "../lib/validations/editorial.js";

const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const doc = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Criterios para elegir." }] }] };
const comparison = { title: "Alternativas", slug: "alternativas", description: "Dos recursos.", content: doc, category_ids: [id(1)], product_ids: [id(2), id(3)] };
const active = { active: true };
const published = { status: "published", category: active };

function form(values) {
  const result = new FormData();
  for (const [key, value] of Object.entries(values)) {
    for (const part of Array.isArray(value) ? value : [value]) result.append(key, key === "content" ? JSON.stringify(part) : part);
  }
  return result;
}

test("el borrador reutiliza la validación editorial y limita relaciones sin exigir información inventada", () => {
  assert.equal(parseComparisonDraft(form({ title: "Opciones" })).success, true);
  assert.equal(parseComparisonDraft(form(comparison)).success, true);
  assert.equal(parseComparisonDraft(form({ ...comparison, product_ids: Array.from({ length: 9 }, (_, index) => id(index + 10)) })).success, false);
  assert.equal(parseComparisonDraft(form({ ...comparison, product_ids: [id(2), id(2)] })).success, false);
  assert.equal(parseComparisonDraft(form({ ...comparison, content: "<script>no</script>" })).success, false);
  assert.equal(parseComparisonDraft(form({ ...comparison, image: "https://external.example/image.png", image_alt: "Imagen" })).success, false);
});

test("solo publica comparativas completas con categoría activa y al menos dos productos públicos", () => {
  assert.deepEqual(comparisonPublicationIssues(comparison, [active], [published, published]), []);
  assert.ok(comparisonPublicationIssues(comparison, [active], [published]).length);
  assert.ok(comparisonPublicationIssues(comparison, [{ active: false }], [published, published]).length);
  assert.ok(comparisonPublicationIssues(comparison, [active], [published, { status: "draft", category: active }]).length);
  assert.ok(comparisonPublicationIssues(comparison, [active], [published, { status: "published", category: { active: false } }]).length);
  assert.ok(comparisonPublicationIssues({ ...comparison, content: null }, [active], [published, published]).length);
});

test("el listado oculta borradores y comparativas con menos de dos productos elegibles", () => {
  const rows = [
    { id: id(10), status: "published", slug: "publica", title: "Pública" },
    { id: id(11), status: "draft", slug: "privada", title: "Privada" },
    { id: id(12), status: "published", slug: "incompleta", title: "Incompleta" },
  ];
  const product = (slug, status = "published", category = active) => ({ slug, title: slug, status, category });
  const links = [
    { comparison_id: id(10), product: product("uno") },
    { comparison_id: id(10), product: product("dos") },
    { comparison_id: id(10), product: product("borrador", "draft") },
    { comparison_id: id(10), product: product("inactivo", "published", { active: false }) },
    { comparison_id: id(11), product: product("uno") },
    { comparison_id: id(11), product: product("dos") },
    { comparison_id: id(12), product: product("uno") },
    { comparison_id: id(12), product: product("uno") },
  ];
  const result = publicComparisons(rows, [{ comparison_id: id(10), category: { slug: "tema", active: true } }], links);
  assert.deepEqual(result.map((item) => item.slug), ["publica"]);
  assert.deepEqual(result[0].productSlugs, ["uno", "dos"]);
  assert.deepEqual(result[0].categorySlugs, ["tema"]);
});

test("las alternativas públicas incluyen solo los campos editoriales permitidos", () => {
  const row = {
    ...published, slug: "recurso", title: "Recurso", benefits: ["Ventaja"], audience: "Personas principiantes",
    evaluation: { editorial_analysis: { limitations: ["Limitación"], requirements: "Conexión", assessment: "Análisis", private_note: "No mostrar" }, secret: "No mostrar" },
    affiliate_url: "https://example.com/private", review_notes: "Notas privadas", price_label: "$10", price_verified_on: "2026-12-27",
  };
  const result = comparisonProduct(row);
  assert.deepEqual(result.analysis, { benefits: ["Ventaja"], limitations: ["Limitación"], audience: "Personas principiantes", requirements: "Conexión", assessment: "Análisis" });
  assert.equal(JSON.stringify(result).includes("No mostrar"), false);
  assert.equal("affiliate_url" in result, false);
  assert.equal(result.priceLabel, "$10");
  assert.equal(result.priceVerifiedOn, "2026-12-27");
  assert.equal(comparisonProduct({ ...row, price_verified_on: "2026-02-30" }).priceLabel, null);
  assert.equal(comparisonProduct({ ...row, price_verified_on: null }).priceLabel, null);
  assert.equal(comparisonProduct({ ...row, status: "draft" }), null);
  assert.equal(comparisonProduct({ ...row, category: { active: false } }), null);
});
