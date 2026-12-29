import test from "node:test";
import assert from "node:assert/strict";
import { findImageReferences, isImageLibraryPath, mentionsImagePath } from "../lib/image-usage.js";

const path = "content/prueba-123.webp";

function clientWith(tables, failingTable = null, maxPage = 100, errorCode = null) {
  return {
    from(table) {
      return {
        select() { return this; },
        order() { return this; },
        async range(start, end) {
          if (table === failingTable) return { data: null, count: null, error: Object.assign(new Error("sin acceso"), { code: errorCode }) };
          const rows = tables[table] || [];
          return { data: rows.slice(start, Math.min(end + 1, start + maxPage)), count: rows.length, error: null };
        },
      };
    },
  };
}

test("valida rutas y encuentra referencias anidadas o codificadas sin aceptar rutas ajenas", () => {
  assert.equal(isImageLibraryPath(path), true);
  for (const invalid of ["../content/prueba-123.webp", "content/a.svg", "https://example.org/a.png", "content/a.webp?x=1", null]) {
    assert.equal(isImageLibraryPath(invalid), false);
  }
  assert.equal(mentionsImagePath({ content: [{ attrs: { src: `https://example.org/${path}` } }] }, path), true);
  assert.equal(mentionsImagePath({ href: `https://example.org/${encodeURIComponent(path)}` }, path), true);
  assert.equal(mentionsImagePath({ href: `100% https://example.org/${encodeURIComponent(path)}` }, path), true);
  assert.equal(mentionsImagePath({ image: "content/otra.webp" }, path), false);
});

test("revisa todas las páginas y devuelve referencias sin exponer el texto de las notas privadas", async () => {
  const products = Array.from({ length: 101 }, (_, index) => ({ id: String(index), title: `Producto ${index}`, status: "draft" }));
  products[100].content = { type: "image", attrs: { src: `https://example.org/${path}` } };
  const client = clientWith({
    products,
    categories: [{ id: "cat", name: "Categoría", active: false, intro: { image: path } }],
    category_drafts: [{ category_id: "cat", content: { name: "Categoría editada", intro: { image: path } } }],
    product_editorial_reviews: [{ product_id: "prod", review_notes: `Secreto privado ${path}` }],
    site_settings: [{ id: "published", content: { reference: encodeURIComponent(path) } }],
  }, null, 25);
  const result = await findImageReferences(client, path);
  assert.equal(result.total, 5);
  assert.deepEqual(result.matches.map((item) => item.kind), ["Producto", "Categoría", "Borrador de categoría", "Notas editoriales", "Configuración"]);
  assert.equal(result.matches[0].href, "/admin/productos/100");
  assert.equal(result.matches[1].state, "inactive");
  assert.equal(result.matches[2].href, "/admin/categorias/cat");
  assert.equal(result.matches[3].href, "/admin/analisis/prod");
  assert.equal(JSON.stringify(result).includes("Secreto privado"), false);
});

test("rechaza la revisión completa si falla alguna fuente", async () => {
  await assert.rejects(findImageReferences(clientWith({}, "guides"), path));
  await assert.rejects(findImageReferences(clientWith({}, "category_drafts", 100, "42501"), path));
  await assert.rejects(findImageReferences(clientWith({}), "../content/prueba-123.webp"));
});

test("mantiene la revisión de imágenes antes de instalar la migración de borradores", async () => {
  const result = await findImageReferences(clientWith({}, "category_drafts", 100, "PGRST205"), path);
  assert.equal(result.total, 0);
});
