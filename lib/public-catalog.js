import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { supabaseConfig } from "./supabase/config";
import { assemblePublicCatalog, publicProduct } from "./public-catalog-mapping";

const listFields = "id,slug,title,description,format,image,image_alt,featured,price_label,price_verified_on,tags,status,category:categories!inner(slug,name,active)";
const detailFields = `${listFields},overview,content,highlights,audience,access_details,producer,payment_details,conditions,affiliate_url,meta_title,meta_description`;

function publicClient() {
  const config = supabaseConfig();
  if (!config) return null;
  return createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (url, options) => fetch(url, { ...options, cache: "no-store" }) },
  });
}

async function readAll(query) {
  const size = 500;
  const all = [];
  for (let start = 0; ; start += size) {
    const { data, error } = await query().range(start, start + size - 1);
    if (error) throw new Error("No se pudo consultar el catálogo público.");
    all.push(...data);
    if (data.length < size) return all;
  }
}

export const getPublicCatalog = cache(async () => {
  const supabase = publicClient();
  if (!supabase) return assemblePublicCatalog([], []);
  const productRows = await readAll(() => supabase.from("products").select(listFields)
    .eq("status", "published").eq("category.active", true).order("sort_order").order("id"));
  if (productRows.length === 0) return assemblePublicCatalog([], []);
  const categoryRows = await readAll(() => supabase.from("categories").select("id,slug,name,description,topics")
    .eq("active", true).order("sort_order").order("id"));
  return assemblePublicCatalog(productRows, categoryRows);
});

export const getPublicProduct = cache(async (slug) => {
  const { products } = await getPublicCatalog();
  const item = products.find((product) => product.slug === slug);
  if (!item || item.status === "example") return item || null;
  const supabase = publicClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("products").select(detailFields)
    .eq("status", "published").eq("category.active", true).eq("slug", slug).maybeSingle();
  if (error) throw new Error("No se pudo consultar el producto.");
  return data ? publicProduct(data) : null;
});
