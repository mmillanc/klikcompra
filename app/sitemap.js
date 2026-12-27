import { isPublishedProduct } from "../data/catalog";
import { guideDates } from "../data/guides";
import { siteUrl } from "../data/site";
import { getPublicCatalog } from "../lib/public-catalog";
import { getPublicGuides } from "../lib/public-guides";
import { getPublicComparisons } from "../lib/public-comparisons";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const [{ categories, products }, guides, comparisons] = await Promise.all([getPublicCatalog(), getPublicGuides(), getPublicComparisons()]);
  const staticPaths = ["", "/categorias", "/guias", "/como-funciona", "/preguntas-frecuentes", "/contacto", "/criterios-editoriales"];
  if (comparisons.length) staticPaths.push("/comparativas");
  const publishedProducts = products.filter(isPublishedProduct);
  const categoryPaths = categories
    .filter((category) => publishedProducts.some((product) => product.category === category.slug) || guides.some((guide) => guide.status === "published" && guide.categorySlugs.includes(category.slug)) || comparisons.some((item) => item.categorySlugs.includes(category.slug)))
    .map((category) => `/categorias/${category.slug}`);
  const productPaths = publishedProducts.map((product) => `/productos/${product.slug}`);
  const guideEntries = guides.map((guide) => {
    const { updatedAt } = guideDates(guide);
    return { url: `${siteUrl}/guias/${guide.slug}`, ...(updatedAt && { lastModified: updatedAt }) };
  });
  const comparisonEntries = comparisons.map((item) => {
    const { updatedAt } = guideDates(item);
    return { url: `${siteUrl}/comparativas/${item.slug}`, ...(updatedAt && { lastModified: updatedAt }) };
  });
  return [...staticPaths, ...categoryPaths, ...productPaths].map((path) => ({ url: `${siteUrl}${path}` })).concat(guideEntries, comparisonEntries);
}
