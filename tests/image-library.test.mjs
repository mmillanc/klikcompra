import test from "node:test";
import assert from "node:assert/strict";
import { catalogLibraryPage, IMAGE_PAGE_SIZE } from "../lib/image-library.js";

const base = "https://example.supabase.co";
const url = (path) => `${base}/storage/v1/object/public/catalog-images/${path}`;

test("lista únicamente imágenes compatibles y nunca acepta rutas ni orígenes externos", () => {
  const rows = [
    { id: "1", name: "a-123.jpg", created_at: "2026-01-01T00:00:00Z" },
    { id: null, name: "carpeta" },
    { id: "2", name: "../archivo.png" },
    { id: "3", name: "imagen.svg" },
    { id: "4", name: "foto.webp" },
  ];
  const result = catalogLibraryPage(rows, "products", url, base);
  assert.deepEqual(result.images.map((item) => item.path), ["products/a-123.jpg", "products/foto.webp"]);
  assert.equal(result.hasMore, false);
  assert.deepEqual(catalogLibraryPage(rows, "../other", url, base).images, []);
  assert.deepEqual(catalogLibraryPage(rows, "products", () => "https://attacker.example/x.png", base).images, []);
});

test("página adicional indica si existen más resultados sin descartar la paginación por archivos no compatibles", () => {
  const rows = Array.from({ length: IMAGE_PAGE_SIZE + 1 }, (_, index) => ({ id: String(index), name: `imagen-${index}.png` }));
  rows[0] = { id: null, name: "subdirectorio" };
  const result = catalogLibraryPage(rows, "content", url, base);
  assert.equal(result.images.length, IMAGE_PAGE_SIZE - 1);
  assert.equal(result.hasMore, true);
  assert.equal(catalogLibraryPage(rows.slice(0, IMAGE_PAGE_SIZE), "content", url, base).hasMore, false);
});
