import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import CatalogLayout from "../../../../../../components/CatalogLayout";
import GuideArticle from "../../../../../../components/GuideArticle";
import ProductCard from "../../../../../../components/ProductCard";
import { requireAdmin } from "../../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../../lib/catalog-images";
import { getPublicCatalog } from "../../../../../../lib/public-catalog";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function GuidePreview({ params }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [guide, categories, links, catalog] = await Promise.all([
    supabase.from("guides").select("title,slug,description,content,image,image_alt").eq("id", id).eq("status", "draft").maybeSingle(),
    supabase.from("guide_categories").select("category:categories(name,slug)").eq("guide_id", id),
    supabase.from("product_guides").select("product:products(slug,status)").eq("guide_id", id),
    getPublicCatalog(),
  ]);
  if (guide.error || categories.error || links.error) throw new Error("No fue posible cargar la vista previa.");
  if (!guide.data) notFound();
  const item = { ...guide.data, image: isCatalogImageUrl(guide.data.image) ? guide.data.image : null, imageAlt: guide.data.image_alt };
  const slugs = links.data.filter((link) => link.product?.status === "published").map((link) => link.product.slug);
  const products = catalog.products.filter((product) => product.status === "published" && slugs.includes(product.slug));
  return <>
    <div className="admin-preview-banner" role="status"><strong>Vista previa privada del borrador</strong><span>Se muestra la última versión guardada y solo los productos relacionados publicados.</span><Link href={`/admin/guias/${id}`}>Volver al editor</Link></div>
    <CatalogLayout breadcrumbs={[{ label: "Guías", href: "/guias" }, { label: item.title }]} eyebrow="GUÍA PRÁCTICA" title={item.title} description={item.description}>
      <GuideArticle guide={item} />
      {products.length > 0 && <section className="guide-related"><h2>Recursos relacionados</h2><div className="product-grid">{products.map((product) => <ProductCard key={product.slug} product={product} />)}</div></section>}
      {categories.data.length > 0 && <section className="guide-related"><h2>Explora por categoría</h2><div className="guide-category-links">{categories.data.filter((row) => row.category).map(({ category }) => <span key={category.slug}>{category.name}</span>)}</div></section>}
    </CatalogLayout>
  </>;
}
