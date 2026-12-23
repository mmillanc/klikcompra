import test from "node:test";
import assert from "node:assert/strict";
import { imageExtension, isCatalogImageUrl, MAX_IMAGE_SIZE } from "../lib/catalog-images.js";
import { parseRichContent } from "../lib/rich-content.js";

const base = "https://example.supabase.co";
const image = `${base}/storage/v1/object/public/catalog-images/content/12345678-abcd.png`;
const doc = (nodes) => JSON.stringify({ type: "doc", content: nodes });

test("acepta contenido estructurado e imágenes del bucket esperado", () => {
  const result = parseRichContent(doc([
    { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Contenido" }] },
    { type: "paragraph", content: [{ type: "text", text: "Más información", marks: [{ type: "link", attrs: { href: "https://example.org" } }] }] },
    { type: "image", attrs: { src: image, alt: "Una imagen", onerror: "alert(1)" } },
  ]), base);
  assert.equal(result.success, true);
  assert.equal(result.data.content[2].attrs.onerror, undefined);
});

test("rechaza HTML, enlaces inseguros, imágenes externas y contenido inválido", () => {
  const invalid = [
    "<script>alert(1)</script>",
    doc([{ type: "iframe", attrs: { src: "https://example.org" } }]),
    doc([{ type: "paragraph", content: [{ type: "text", text: "enlace", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] }]),
    doc([{ type: "image", attrs: { src: "https://other.example/image.png", alt: "Imagen" } }]),
    doc([{ type: "image", attrs: { src: image, alt: "" } }]),
    doc([{ type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Título" }] }]),
  ];
  for (const value of invalid) assert.equal(parseRichContent(value, base).success, false);
});

test("permite tablas sencillas y rechaza celdas de tamaño abusivo", () => {
  const table = { type: "table", content: [{ type: "tableRow", content: [
    { type: "tableHeader", attrs: { colspan: 1, rowspan: 1 }, content: [{ type: "paragraph", content: [{ type: "text", text: "Característica" }] }] },
    { type: "tableCell", attrs: { colspan: 1, rowspan: 1 }, content: [{ type: "paragraph", content: [{ type: "text", text: "Detalle" }] }] },
  ] }] };
  assert.equal(parseRichContent(doc([table]), base).success, true);
  table.content[0].content[1].attrs.colspan = 100000;
  assert.equal(parseRichContent(doc([table]), base).success, false);
});

test("restringe imágenes al proyecto y valida su firma y tipo", () => {
  assert.equal(isCatalogImageUrl(image, base), true);
  assert.equal(isCatalogImageUrl(`${image}?x=1`, base), false);
  assert.equal(isCatalogImageUrl(image, "https://other.supabase.co"), false);
  assert.equal(isCatalogImageUrl(`${base}/storage/v1/object/public/catalog-images/products/../secret.png`, base), false);
  assert.equal(imageExtension("image/png", Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])), "png");
  assert.equal(imageExtension("image/jpeg", Uint8Array.from([255, 216, 255])), "jpg");
  assert.equal(imageExtension("image/png", Uint8Array.from([255, 216, 255])), null);
  assert.equal(MAX_IMAGE_SIZE, 5 * 1024 * 1024);
});
