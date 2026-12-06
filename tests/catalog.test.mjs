import assert from "node:assert/strict";
import test from "node:test";
import { affiliateUrlFor, categories, matchesCategory, matchesProduct, productDetailsFor, products } from "../data/catalog.js";
import { findGuide, guides, guidesForCategory, matchesGuide } from "../data/guides.js";

test("encuentra categorías por temas sin depender de tildes", () => {
  assert.equal(matchesCategory(categories.find((item) => item.slug === "bienestar"), "habitos"), true);
  assert.equal(matchesCategory(categories.find((item) => item.slug === "negocios"), "marketing"), true);
});

test("encuentra productos por nombre, categoría y términos de su temática", () => {
  const product = products.find((item) => item.slug === "crea-contenido-con-intencion");
  assert.equal(matchesProduct(product, "intencion"), true);
  assert.equal(matchesProduct(product, "curso creatividad"), true);
  assert.equal(matchesProduct(product, "creacion contenido"), true);
  assert.equal(matchesProduct(product, "bienestar"), false);
});

test("los temas de una categoría no atribuyen características a todos sus productos", () => {
  const product = products.find((item) => item.slug === "de-idea-a-negocio-digital");
  assert.equal(matchesProduct(product, "marketing"), false);
  assert.equal(matchesProduct(product, ""), true);
});

test("solo permite enlaces HTTPS de afiliado en productos publicados", () => {
  assert.equal(affiliateUrlFor({ status: "example", affiliateUrl: "https://example.com/" }), null);
  assert.equal(affiliateUrlFor({ status: "published", affiliateUrl: "javascript:alert(1)" }), null);
  assert.equal(affiliateUrlFor({ status: "published", affiliateUrl: "https://user:pass@example.com/" }), null);
  assert.equal(affiliateUrlFor({ status: "published", affiliateUrl: "https://example.com/producto" }), "https://example.com/producto");
});

test("muestra solo información comercial aportada para productos publicados", () => {
  const details = productDetailsFor({
    status: "published",
    highlights: [" Módulo de introducción ", "", null],
    audience: " Personas principiantes ",
    priceLabel: "$10.000 CLP",
  });
  assert.deepEqual(details.highlights, ["Módulo de introducción"]);
  assert.equal(details.audience, "Personas principiantes");
  assert.equal(details.priceLabel, "$10.000 CLP");
  assert.equal(details.conditions, "");
});

test("no expone información comercial de productos de ejemplo", () => {
  const details = productDetailsFor({ status: "example", priceLabel: "$10.000 CLP", highlights: ["Contenido"] });
  assert.deepEqual(details, { highlights: [] });
});

test("las guías se encuentran por tema y se relacionan con categorías", () => {
  const guide = findGuide("como-elegir-un-curso-online");
  assert.ok(guide);
  assert.equal(matchesGuide(guide, "elegir curso"), true);
  assert.equal(matchesGuide(guide, "palabrainexistente"), false);
  assert.ok(guidesForCategory("negocios").includes(guide));
  assert.deepEqual(guidesForCategory("inexistente"), []);
  assert.equal(new Set(guides.map((item) => item.slug)).size, guides.length);
});
