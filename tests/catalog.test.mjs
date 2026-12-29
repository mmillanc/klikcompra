import assert from "node:assert/strict";
import test from "node:test";
import { affiliateUrlFor, categories, featuredProducts, matchesCategory, matchesProduct, productDetailsFor, products, relatedProductsFor } from "../data/catalog.js";
import { findGuide, guideDates, guides, guidesForCategory, matchesGuide } from "../data/guides.js";
import { breadcrumbSchema, defaultSocialImage, socialMetadata } from "../data/seo.js";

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

test("productos relacionados son publicados, distintos y priorizan la misma categoría", () => {
  const current = { slug: "actual", status: "published", category: "negocios" };
  const catalog = [
    { slug: "otro", status: "published", category: "bienestar" },
    { slug: "ejemplo", status: "example", category: "negocios" },
    current,
    { slug: "primero", status: "published", category: "negocios" },
    { slug: "borrador", status: "draft", category: "negocios" },
    { slug: "segundo", status: "published", category: "negocios" },
    { slug: "tercero", status: "published", category: "bienestar" },
  ];

  assert.deepEqual(relatedProductsFor(current, catalog).map((item) => item.slug), ["primero", "segundo", "otro"]);
  assert.deepEqual(relatedProductsFor(current, [current, catalog[1], catalog[4]]), []);
});

test("la selección de portada incluye solo productos marcados como destacados", () => {
  const catalog = [
    { slug: "no-destacado", title: "Curso de ejemplo", featured: false },
    { slug: "destacado", featured: true },
    { slug: "sin-marca" },
    { slug: "otro-destacado", featured: true },
  ];
  assert.deepEqual(featuredProducts(catalog).map((item) => item.slug), ["destacado", "otro-destacado"]);
  assert.equal(matchesProduct(catalog[0], "curso"), true);
  assert.deepEqual(featuredProducts([]), []);
});

test("solo usa fechas de guía válidas y no acepta actualizaciones anteriores a la publicación", () => {
  assert.deepEqual(guideDates({}), { publishedAt: undefined, updatedAt: undefined });
  assert.deepEqual(guideDates({ publishedAt: "2024-02-29", updatedAt: "2024-03-01" }), { publishedAt: "2024-02-29", updatedAt: "2024-03-01" });
  assert.deepEqual(guideDates({ publishedAt: "2023-02-29", updatedAt: "2024-01-01" }), { publishedAt: undefined, updatedAt: "2024-01-01" });
  assert.deepEqual(guideDates({ publishedAt: "2024-03-01", updatedAt: "2024-02-29" }), { publishedAt: "2024-03-01", updatedAt: undefined });
});

test("metadatos sociales mantienen una imagen válida y rutas canónicas", () => {
  const fallback = socialMetadata({ title: "Guía", description: "Descripción", path: "/guias/guia", image: "javascript:alert(1)", type: "article", publishedAt: "2024-01-01" });
  assert.equal(fallback.openGraph.url, "https://www.klikcompra.cl/guias/guia");
  assert.equal(fallback.openGraph.images[0].url, defaultSocialImage.url);
  assert.equal(fallback.openGraph.publishedTime, "2024-01-01");
  const product = socialMetadata({ title: "Producto", description: "Descripción", path: "/productos/producto", image: "/productos/portada.jpg" });
  assert.equal(product.openGraph.images[0].url, "https://www.klikcompra.cl/productos/portada.jpg");
});

test("breadcrumbs estructurados coinciden con la ruta visible", () => {
  const schema = breadcrumbSchema([{ label: "Guías", href: "/guias" }, { label: "Una guía" }], "/guias/una-guia");
  assert.deepEqual(schema.itemListElement.map(({ name, item }) => [name, item]), [
    ["Inicio", "https://www.klikcompra.cl/"],
    ["Guías", "https://www.klikcompra.cl/guias"],
    ["Una guía", "https://www.klikcompra.cl/guias/una-guia"],
  ]);
});
