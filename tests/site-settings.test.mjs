import test from "node:test";
import assert from "node:assert/strict";
import { defaultSiteSettings } from "../data/site-settings.js";
import { parseSiteSettings, settingsOrDefaults, siteSettingsAreSupported } from "../lib/validations/site-settings.js";

function form(values = {}) {
  const input = { ...defaultSiteSettings, ...values };
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) {
    if (key === "show_guides") {
      if (value) data.set(key, "on");
    } else data.set(key, value);
  }
  return data;
}

test("la configuración inicial conserva la portada y no inventa datos de contacto", () => {
  const parsed = parseSiteSettings(form());
  assert.equal(parsed.success, true);
  assert.deepEqual(parsed.data, defaultSiteSettings);
  assert.equal(parsed.data.contact_responsible, "");
  assert.equal(parsed.data.contact_email, "");
  assert.deepEqual(settingsOrDefaults(null), defaultSiteSettings);
});

test("permite editar textos y controlar guías con validación de metadatos y contacto", () => {
  const parsed = parseSiteSettings(form({ hero_title: " Descubre soluciones ", show_guides: false, contact_email: "contacto@example.org" }));
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.hero_title, "Descubre soluciones");
  assert.equal(parsed.data.show_guides, false);
  assert.equal(parsed.data.contact_email, "contacto@example.org");
  assert.equal(parseSiteSettings(form({ contact_email: "javascript:alert(1)" })).success, false);
  assert.equal(parseSiteSettings(form({ home_meta_title: "x".repeat(71) })).success, false);
  assert.equal(parseSiteSettings(form({ hero_description: " " })).success, false);
});

test("impide editar configuraciones desconocidas o incompatibles y aplica valores por defecto seguros", () => {
  assert.equal(siteSettingsAreSupported({ hero_title: "Una portada" }), true);
  assert.equal(siteSettingsAreSupported({ hero_title: "" }), false);
  assert.equal(siteSettingsAreSupported({ desconocido: "conservar" }), false);
  assert.equal(siteSettingsAreSupported(["otro formato"]), false);
  assert.deepEqual(settingsOrDefaults({ contact_email: "invalido" }), defaultSiteSettings);
  assert.equal(settingsOrDefaults({ hero_title: "Otra portada" }).hero_title, "Otra portada");
});
