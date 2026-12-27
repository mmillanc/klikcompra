import "server-only";
import { cache } from "react";
import { defaultSiteSettings } from "../data/site-settings";
import { publicClient } from "./public-catalog";
import { settingsOrDefaults } from "./validations/site-settings";

export const getPublicSiteSettings = cache(async () => {
  const supabase = publicClient();
  if (!supabase) return { ...defaultSiteSettings };
  const { data, error } = await supabase.from("site_settings").select("content").eq("id", "published").maybeSingle();
  if (error && !["PGRST205", "42P01"].includes(error.code)) throw new Error("No se pudo consultar la configuración pública.");
  return settingsOrDefaults(data?.content);
});
