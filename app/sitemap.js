import { categories, isPublishedProduct, products } from "../data/catalog";
import { guides } from "../data/guides";
import { siteUrl } from "../data/site";

export default function sitemap() {
  const staticPaths = ["", "/categorias", "/guias", "/como-funciona", "/preguntas-frecuentes", "/contacto", "/criterios-editoriales"];
  const publishedProducts = products.filter(isPublishedProduct);
  const categoryPaths = categories
    .filter((category) => publishedProducts.some((product) => product.category === category.slug))
    .map((category) => `/categorias/${category.slug}`);
  const productPaths = publishedProducts.map((product) => `/productos/${product.slug}`);
  const guidePaths = guides.map((guide) => `/guias/${guide.slug}`);
  return [...staticPaths, ...categoryPaths, ...productPaths, ...guidePaths].map((path) => ({ url: `${siteUrl}${path}` }));
}
