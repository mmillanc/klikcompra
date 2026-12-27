import "server-only";
import { cache } from "react";
import { publicClient, readAll } from "./public-catalog";
import { comparisonProduct, publicComparisons } from "./public-comparisons-mapping";
import { parseRichContent } from "./rich-content";

const fields = "id,title,slug,description,image,image_alt,meta_title,meta_description,status,published_at,updated_at";
export const comparisonProductFields = "slug,title,description,format,image,image_alt,benefits,audience,evaluation,price_label,price_verified_on,status,category:categories!inner(slug,name,active)";

async function comparisonRows(supabase) {
  const size = 500;
  const rows = [];
  for (let start = 0; ; start += size) {
    const { data, error } = await supabase.from("comparisons").select(fields).eq("status", "published")
      .order("updated_at", { ascending: false }).order("id").range(start, start + size - 1);
    if (error?.code === "PGRST205" || error?.code === "42P01") return [];
    if (error) throw new Error("No se pudieron consultar las comparativas.");
    rows.push(...data);
    if (data.length < size) return rows;
  }
}

export const getPublicComparisons = cache(async () => {
  const supabase = publicClient();
  if (!supabase) return [];
  const rows = await comparisonRows(supabase);
  if (!rows.length) return [];
  const [categories, products] = await Promise.all([
    readAll(() => supabase.from("comparison_categories").select("comparison_id,category:categories!inner(slug,active)")
      .eq("category.active", true).order("comparison_id").order("category_id")),
    readAll(() => supabase.from("comparison_products").select("comparison_id,product:products!inner(slug,title,status,category:categories!inner(active))")
      .eq("product.status", "published").eq("product.category.active", true).order("comparison_id").order("product_id")),
  ]);
  return publicComparisons(rows, categories, products);
});

export const getPublicComparison = cache(async (slug) => {
  const comparison = (await getPublicComparisons()).find((item) => item.slug === slug);
  if (!comparison) return null;
  const supabase = publicClient();
  if (!supabase) return null;
  const [item, links] = await Promise.all([
    supabase.from("comparisons").select("content").eq("id", comparison.id).eq("status", "published").maybeSingle(),
    supabase.from("comparison_products").select(`product:products!inner(${comparisonProductFields})`)
      .eq("comparison_id", comparison.id).eq("product.status", "published").eq("product.category.active", true),
  ]);
  if (item.error || links.error) throw new Error("No se pudo consultar la comparativa.");
  if (!item.data) return null;
  const products = links.data.map((link) => comparisonProduct(link.product)).filter(Boolean)
    .sort((a, b) => a.title.localeCompare(b.title, "es"));
  if (products.length < 2) return null;
  const content = item.data.content ? parseRichContent(JSON.stringify(item.data.content)) : { success: true, data: null };
  return { ...comparison, content: content.success ? content.data : null, products };
});
