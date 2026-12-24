import "server-only";
import { cache } from "react";
import { guides as exampleGuides } from "../data/guides";
import { isCatalogImageUrl } from "./catalog-images";
import { parseRichContent } from "./rich-content";
import { publicClient, readAll } from "./public-catalog";
import { assemblePublicGuides } from "./public-guides-mapping";

const fields = "id,title,slug,description,image,image_alt,meta_title,meta_description,status,published_at,updated_at";

function mappedGuide(row, categoryLinks, productLinks, isLegacy) {
  if (row.status !== "published") return null;
  return {
    slug: row.slug, title: row.title, description: row.description || "", status: "published",
    image: isCatalogImageUrl(row.image) ? row.image : null, imageAlt: row.image_alt || "",
    metaTitle: row.meta_title, metaDescription: row.meta_description,
    publishedAt: isLegacy ? undefined : row.published_at?.slice(0, 10), updatedAt: isLegacy ? undefined : row.updated_at?.slice(0, 10),
    categorySlugs: categoryLinks.filter((link) => link.guide_id === row.id && link.category?.active).map((link) => link.category.slug),
    productSlugs: productLinks.filter((link) => link.guide_id === row.id && link.product?.status === "published" && link.product.category?.active).map((link) => link.product.slug),
  };
}

export const getPublicGuides = cache(async () => {
  const supabase = publicClient();
  if (!supabase) return exampleGuides;
  const markers = await readAll(() => supabase.from("legacy_guide_migrations").select("slug").order("slug"));
  const replacedSlugs = markers.map((marker) => marker.slug);
  const rows = await readAll(() => supabase.from("guides").select(fields).eq("status", "published").order("updated_at", { ascending: false }).order("id"));
  if (!rows.length) return assemblePublicGuides(exampleGuides, [], replacedSlugs);
  const [categoryLinks, productLinks] = await Promise.all([
    readAll(() => supabase.from("guide_categories").select("guide_id,category:categories!inner(slug,active)").eq("category.active", true).order("guide_id").order("category_id")),
    readAll(() => supabase.from("product_guides").select("guide_id,product:products!inner(slug,status,category:categories!inner(active))").eq("product.status", "published").eq("product.category.active", true).order("guide_id").order("product_id")),
  ]);
  const mapped = rows.map((row) => mappedGuide(row, categoryLinks, productLinks,
    replacedSlugs.includes(row.slug) || exampleGuides.some((example) => example.slug === row.slug))).filter(Boolean);
  return assemblePublicGuides(exampleGuides, mapped, replacedSlugs);
});

export const getPublicGuide = cache(async (slug) => {
  const guide = (await getPublicGuides()).find((item) => item.slug === slug);
  if (!guide || guide.status !== "published") return guide || null;
  const supabase = publicClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("guides").select("content").eq("status", "published").eq("slug", slug).maybeSingle();
  if (error) throw new Error("No se pudo consultar la guía.");
  if (!data) return null;
  const content = data.content ? parseRichContent(JSON.stringify(data.content)) : { success: true, data: null };
  return { ...guide, content: content.success ? content.data : null };
});
