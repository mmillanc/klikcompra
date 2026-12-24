import test from "node:test";
import assert from "node:assert/strict";
import { analysisFromProduct, canEditProductAnalysis, mergeEditorialEvaluation } from "../lib/editorial-analysis.js";
import { publicProduct } from "../lib/public-catalog-mapping.js";
import { analysisFormValues, parseProductAnalysis } from "../lib/validations/analysis.js";

function form(values = {}) {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}

test("valida ventajas, limitaciones, público, requisitos y valoración sin exigir datos inventados", () => {
  assert.deepEqual(parseProductAnalysis(form()).data, {
    benefits: [], limitations: [], audience: null, requirements: null, assessment: null,
  });
  const result = parseProductAnalysis(form({
    benefits: "  Contenido organizado  \n\n Acceso flexible ",
    limitations: "No incluye tutorías\rRequiere conexión",
    audience: " Personas principiantes ", requirements: " Equipo compatible ", assessment: " Revisar el temario ",
  }));
  assert.equal(result.success, true);
  assert.deepEqual(result.data, {
    benefits: ["Contenido organizado", "Acceso flexible"],
    limitations: ["No incluye tutorías", "Requiere conexión"],
    audience: "Personas principiantes", requirements: "Equipo compatible", assessment: "Revisar el temario",
  });
});

test("rechaza listas y textos demasiado extensos y conserva lo escrito para corregirlos", () => {
  const tooMany = Array.from({ length: 21 }, (_, index) => `Elemento ${index}`).join("\n");
  assert.equal(parseProductAnalysis(form({ benefits: tooMany })).success, false);
  assert.equal(parseProductAnalysis(form({ limitations: "x".repeat(301) })).success, false);
  assert.equal(parseProductAnalysis(form({ audience: "x".repeat(2001) })).success, false);
  const input = form({ assessment: "x".repeat(3001), benefits: "Ventaja a conservar" });
  assert.equal(parseProductAnalysis(input).success, false);
  assert.equal(analysisFormValues(input).benefits, "Ventaja a conservar");
});

test("conserva otros datos de evaluación al guardar el análisis", () => {
  const existing = { otra_evaluacion: { dato: "conservar" }, editorial_analysis: { campo_futuro: "conservar" } };
  const analysis = { limitations: ["Sin tutorías"], requirements: "Conexión", assessment: "Una opción para revisar" };
  assert.deepEqual(mergeEditorialEvaluation(existing, analysis), {
    otra_evaluacion: { dato: "conservar" },
    editorial_analysis: { campo_futuro: "conservar", ...analysis },
  });
  assert.deepEqual(existing, { otra_evaluacion: { dato: "conservar" }, editorial_analysis: { campo_futuro: "conservar" } });
});

test("no permite sobrescribir evaluaciones o ventajas con un formato no compatible", () => {
  for (const product of [
    { evaluation: ["otro formato"] },
    { evaluation: { editorial_analysis: "texto previo" } },
    { evaluation: { editorial_analysis: { limitations: "texto previo" } } },
    { evaluation: { editorial_analysis: { requirements: { detalle: "previo" } } } },
    { benefits: ["Una ventaja\ncon dos líneas"] },
    { benefits: Array(21).fill("Una ventaja") },
  ]) assert.equal(canEditProductAnalysis(product), false);
  assert.throws(() => mergeEditorialEvaluation(["otro formato"], {}));
});

test("extrae solo los campos públicos previstos y respeta el estado del producto", () => {
  const row = {
    slug: "recurso-verificable", title: "Recurso", status: "published", content: null,
    category: { active: true, slug: "aprendizaje", name: "Aprendizaje" },
    benefits: ["Ventaja"], audience: "Principiantes", review_notes: "Privado",
    evaluation: { otro_campo: "No incluir", editorial_analysis: { limitations: ["Limitación"], requirements: "Conexión", assessment: "Valoración", otro_campo: "No incluir" } },
  };
  const expected = { benefits: ["Ventaja"], limitations: ["Limitación"], audience: "Principiantes", requirements: "Conexión", assessment: "Valoración" };
  assert.deepEqual(analysisFromProduct(row), expected);
  assert.deepEqual(publicProduct(row).editorialAnalysis, expected);
  assert.equal(Object.hasOwn(publicProduct(row), "evaluation"), false);
  assert.equal(Object.hasOwn(publicProduct(row), "review_notes"), false);
  assert.equal(publicProduct({ ...row, status: "draft" }), null);
  assert.equal(publicProduct({ ...row, category: { ...row.category, active: false } }), null);
});
