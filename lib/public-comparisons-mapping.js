import { isCatalogImageUrl } from "./catalog-images.js";
import { analysisFromProduct } from "./editorial-analysis.js";
import { verifiedDate } from "./public-catalog-mapping.js";

export function comparisonProduct(row) {
  if (!row || row.status !== "published" || !row.category?.active || typeof row.slug !== "string") return null;
  return {
    slug: row.slug, title: row.title, description: row.description || "", format: row.format || "Recurso digital",
    image: isCatalogImageUrl(row.image) ? row.image : null, imageAlt: row.image_alt || "",
    priceLabel: verifiedDate(row.price_verified_on) && typeof row.price_label === "string" && row.price_label.trim() ? row.price_label : null,
    priceVerifiedOn: verifiedDate(row.price_verified_on) && typeof row.price_label === "string" && row.price_label.trim() ? row.price_verified_on : null,
    analysis: analysisFromProduct(row),
  };
}

export function publicComparisons(rows, categoryLinks, productLinks) {
  return rows.flatMap((row) => {
    if (row.status !== "published") return [];
    const products = productLinks.filter((link) => link.comparison_id === row.id
      && link.product?.status === "published" && link.product.category?.active && typeof link.product.slug === "string")
      .map((link) => link.product);
    const productSlugs = [...new Set(products.map((product) => product.slug))];
    if (productSlugs.length < 2) return [];
    return [{
      id: row.id, slug: row.slug, title: row.title, description: row.description || "",
      status: "published", image: isCatalogImageUrl(row.image) ? row.image : null, imageAlt: row.image_alt || "",
      metaTitle: row.meta_title, metaDescription: row.meta_description,
      publishedAt: row.published_at?.slice(0, 10), updatedAt: row.updated_at?.slice(0, 10),
      categorySlugs: categoryLinks.filter((link) => link.comparison_id === row.id && link.category?.active).map((link) => link.category.slug),
      productSlugs, productTitles: products.map((product) => product.title).filter((title) => typeof title === "string"),
    }];
  });
}
