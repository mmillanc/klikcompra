import test from "node:test";
import assert from "node:assert/strict";
import { canTransition, publicationIssues } from "../lib/validations/publication.js";
import { assemblePublicCatalog, publicProduct } from "../lib/public-catalog-mapping.js";
import { matchesProduct } from "../data/catalog.js";

const base = "https://example.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_URL = base;
const image = `${base}/storage/v1/object/public/catalog-images/products/12345678-abcd.png`;
const product = {
  title: "Recurso verificable", slug: "recurso-verificable", category_id: "a37b9d71-1788-4422-987f-d5ef114b0a10",
  category: { slug: "aprendizaje", name: "Aprendizaje", active: true },
  description: "Una descripción del recurso.", format: "Curso", image, image_alt: "Portada del recurso",
  affiliate_url: "https://example.org/oferta", featured: true, content: null, status: "draft",
};

test("publica únicamente fichas completas sin exigir precios", () => {
  assert.deepEqual(publicationIssues(product), []);
  assert.ok(publicationIssues({ ...product, category: { ...product.category, active: false } }).length);
  assert.ok(publicationIssues({ ...product, image_alt: "" }).length);
  assert.ok(publicationIssues({ ...product, affiliate_url: "http://example.org" }).length);
  assert.ok(publicationIssues({ ...product, slug: "de-idea-a-negocio-digital" }).length);
  assert.ok(publicationIssues({ ...product, price_label: "$20.000" }).length);
  assert.deepEqual(publicationIssues({ ...product, price_label: "$20.000", price_verified_on: "2024-02-29" }), []);
});

test("solo admite transiciones de estado previstas", () => {
  assert.equal(canTransition("draft", "published"), true);
  assert.equal(canTransition("published", "draft"), true);
  assert.equal(canTransition("archived", "draft"), true);
  assert.equal(canTransition("archived", "published"), false);
  assert.equal(canTransition("constructor", "draft"), false);
});

test("no expone borradores ni categorías inactivas y conserva los ejemplos si no hay publicaciones", () => {
  assert.equal(publicProduct(product), null);
  assert.equal(publicProduct({ ...product, status: "published", category: { ...product.category, active: false } }), null);
  const demo = assemblePublicCatalog([product], []);
  assert.equal(demo.isDemo, true);
  assert.ok(demo.products.every((item) => item.status === "example"));
});

test("muestra solo información pública y precios con fecha de verificación", () => {
  const row = { ...product, status: "published", price_label: "$20.000", review_notes: "Privado" };
  const withoutDate = publicProduct(row);
  assert.equal(withoutDate.priceLabel, null);
  assert.equal(Object.hasOwn(withoutDate, "review_notes"), false);
  const withDate = publicProduct({ ...row, price_verified_on: "2024-02-29" });
  assert.equal(withDate.priceLabel, "$20.000");
  const catalog = assemblePublicCatalog([{ ...row, price_verified_on: "2024-02-29" }], [{ slug: "aprendizaje", name: "Aprendizaje", topics: [] }]);
  assert.equal(catalog.isDemo, false);
  assert.equal(catalog.products.length, 1);
  assert.ok(catalog.categories.some((item) => item.slug === "aprendizaje"));
  assert.equal(matchesProduct(catalog.products[0], "aprendizaje"), true);
});
