import test from "node:test";
import assert from "node:assert/strict";
import { parseCategory, parseProductDraft, productFormValues, slugFromName } from "../lib/validations/catalog.js";

function productForm(overrides = {}) {
  const data = new FormData();
  const values = { title: "Guía para empezar", category_id: "a37b9d71-1788-4422-987f-d5ef114b0a10", ...overrides };
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

test("genera identificadores legibles y valida categorías", () => {
  assert.equal(slugFromName("  Creación & Negocios  "), "creacion-negocios");
  const form = new FormData();
  form.set("name", "Desarrollo personal");
  assert.equal(parseCategory(form).data.slug, "desarrollo-personal");
  form.set("slug", "../incorrecto");
  assert.equal(parseCategory(form).success, false);
});

test("un borrador admite información incompleta sin inventar datos", () => {
  const result = parseProductDraft(productForm({ status: "published" }));
  assert.equal(result.success, true);
  assert.equal(result.data.slug, "guia-para-empezar");
  assert.equal(result.data.affiliate_url, null);
  assert.equal(result.data.price_label, null);
  assert.equal(result.data.price_verified_on, null);
  assert.equal(result.data.featured, false);
  assert.equal(Object.hasOwn(result.data, "status"), false);
});

test("rechaza enlaces inseguros, fechas imposibles y categorías inválidas", () => {
  for (const values of [
    { affiliate_url: "http://example.com" },
    { affiliate_url: "https://user:password@example.com" },
    { price_verified_on: "2025-02-29" },
    { category_id: "no-es-un-uuid" },
    { slug: "Ruta/No-Permitida" },
  ]) {
    assert.equal(parseProductDraft(productForm(values)).success, false);
  }
});

test("conserva lo escrito para corregir un borrador inválido", () => {
  const form = productForm({ title: "Texto a conservar", affiliate_url: "http://example.com" });
  assert.equal(parseProductDraft(form).success, false);
  assert.equal(productFormValues(form).title, "Texto a conservar");
  assert.equal(productFormValues(form).affiliate_url, "http://example.com");
});

test("conserva información comercial verificable y destacado", () => {
  const result = parseProductDraft(productForm({
    affiliate_url: "https://example.com/oferta",
    price_label: "CLP 20.000",
    price_verified_on: "2024-02-29",
    featured: "on",
  }));
  assert.equal(result.success, true);
  assert.equal(result.data.affiliate_url, "https://example.com/oferta");
  assert.equal(result.data.price_verified_on, "2024-02-29");
  assert.equal(result.data.featured, true);
});
