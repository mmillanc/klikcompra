import { z } from "zod";
import { defaultSiteSettings } from "../../data/site-settings.js";

const required = (max) => z.string().trim().min(1, "Completa este campo.").max(max, `Usa como máximo ${max} caracteres.`);
const optional = (max) => z.string().trim().max(max, `Usa como máximo ${max} caracteres.`);
const email = optional(254).refine((value) => !value || /^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value), "Escribe un correo válido.");

export const siteSettingsSchema = z.object({
  hero_title: required(100), hero_emphasis: required(100), hero_description: required(300),
  categories_title: required(100), categories_description: required(300),
  products_title: required(100), products_emphasis: required(100), products_description: required(300),
  guides_title: required(100), guides_description: required(300), show_guides: z.boolean(),
  about_description: required(500),
  home_meta_title: required(70), home_meta_description: required(160),
  contact_responsible: optional(200), contact_email: email,
});

export function settingsFormValues(formData) {
  const values = {};
  for (const key of Object.keys(defaultSiteSettings)) {
    if (key === "show_guides") values[key] = formData.get(key) === "on";
    else {
      const value = formData.get(key);
      values[key] = typeof value === "string" ? value.slice(0, 10000) : "";
    }
  }
  return values;
}

export function parseSiteSettings(formData) {
  return siteSettingsSchema.safeParse(settingsFormValues(formData));
}

export function settingsOrDefaults(content) {
  const value = content && typeof content === "object" && !Array.isArray(content) ? content : {};
  const parsed = siteSettingsSchema.safeParse({ ...defaultSiteSettings, ...value });
  return parsed.success ? parsed.data : { ...defaultSiteSettings };
}

export function siteSettingsAreSupported(content) {
  return Boolean(content && typeof content === "object" && !Array.isArray(content)
    && Object.keys(content).every((key) => Object.hasOwn(defaultSiteSettings, key))
    && siteSettingsSchema.safeParse({ ...defaultSiteSettings, ...content }).success);
}
