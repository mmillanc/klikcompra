import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import CatalogLayout from "../../../../../../components/CatalogLayout";
import ComparisonProducts from "../../../../../../components/ComparisonProducts";
import GuideArticle from "../../../../../../components/GuideArticle";
import { requireAdmin } from "../../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../../lib/catalog-images";
import { comparisonProductFields } from "../../../../../../lib/public-comparisons";
import { comparisonProduct } from "../../../../../../lib/public-comparisons-mapping";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ComparisonPreview({ params }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [comparison, links] = await Promise.all([
    supabase.from("comparisons").select("title,slug,description,content,image,image_alt").eq("id", id).eq("status", "draft").maybeSingle(),
    supabase.from("comparison_products").select(`product:products!inner(${comparisonProductFields})`).eq("comparison_id", id),
  ]);
  if (comparison.error || links.error) throw new Error("No fue posible cargar la vista previa.");
  if (!comparison.data) notFound();
  const item = { ...comparison.data, image: isCatalogImageUrl(comparison.data.image) ? comparison.data.image : null, imageAlt: comparison.data.image_alt };
  const products = links.data.map((link) => comparisonProduct(link.product)).filter(Boolean)
    .sort((a, b) => a.title.localeCompare(b.title, "es"));
  return <>
    <div className="admin-preview-banner" role="status"><strong>Vista previa privada del borrador</strong><span>Se muestra la última versión guardada y solo los productos publicados en categorías activas.</span><Link href={`/admin/comparativas/${id}`}>Volver al editor</Link></div>
    <CatalogLayout breadcrumbs={[{ label: "Comparativas", href: "/comparativas" }, { label: item.title }]} eyebrow="COMPARATIVA EDITORIAL" title={item.title} description={item.description}>
      <GuideArticle guide={item} />
      <ComparisonProducts products={products} preview />
    </CatalogLayout>
  </>;
}
