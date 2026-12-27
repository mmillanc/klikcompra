import { categories as examples, products as exampleProducts } from "../data/catalog.js";
import { isCatalogImageUrl } from "./catalog-images.js";
import { analysisFromProduct } from "./editorial-analysis.js";
import { parseRichContent } from "./rich-content.js";

export function verifiedDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function publicProduct(row) {
  const category = row.category;
  if (row.status !== "published" || !category?.active || typeof category.slug !== "string") return null;
  const parsedContent = row.content ? parseRichContent(JSON.stringify(row.content)) : { success: true, data: null };
  return {
    slug: row.slug, title: row.title, description: row.description || "", format: row.format || "Recurso digital",
    category: category.slug, categoryName: category.name, status: "published", featured: row.featured === true,
    image: isCatalogImageUrl(row.image) ? row.image : null, imageAlt: row.image_alt || "",
    priceLabel: verifiedDate(row.price_verified_on) ? row.price_label : null,
    priceVerifiedOn: verifiedDate(row.price_verified_on) && row.price_label ? row.price_verified_on : null,
    topics: Array.isArray(row.tags) ? row.tags.filter((tag) => typeof tag === "string") : [],
    ...(Object.hasOwn(row, "content") ? {
      overview: row.overview, content: parsedContent.success ? parsedContent.data : null,
      highlights: row.highlights, audience: row.audience, accessDetails: row.access_details,
      editorialAnalysis: analysisFromProduct(row),
      producer: row.producer, paymentDetails: row.payment_details, conditions: row.conditions,
      affiliateUrl: row.affiliate_url, metaTitle: row.meta_title, metaDescription: row.meta_description,
    } : {}),
  };
}

export function assemblePublicCatalog(productRows, categoryRows) {
  const products = productRows.map(publicProduct).filter(Boolean);
  const categories = [...examples];
  for (const row of categoryRows) {
    const index = categories.findIndex((category) => category.slug === row.slug);
    const fallback = index < 0 ? {} : categories[index];
    const intro = row.intro ? parseRichContent(JSON.stringify(row.intro)) : { success: true, data: null };
    const category = {
      ...fallback, slug: row.slug, name: row.name, description: row.description || "",
      topics: Array.isArray(row.topics) ? row.topics.filter((topic) => typeof topic === "string") : [],
      image: isCatalogImageUrl(row.image) ? row.image : null, imageAlt: row.image_alt || "",
      intro: intro.success ? intro.data : null, metaTitle: row.meta_title, metaDescription: row.meta_description,
    };
    if (index < 0) categories.push(category);
    else categories[index] = category;
  }
  return { products: products.length ? products : exampleProducts, categories, isDemo: products.length === 0 };
}
