import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import CatalogLayout from "../../../../../../components/CatalogLayout";
import ProductPageContent from "../../../../../../components/ProductPageContent";
import { requireAdmin } from "../../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../../lib/catalog-images";
import { analysisFromProduct } from "../../../../../../lib/editorial-analysis";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ProductPreview({ params }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const { data, error } = await supabase.from("products")
    .select("title, slug, description, format, overview, image, image_alt, content, highlights, benefits, evaluation, audience, access_details, producer, price_label, price_verified_on, payment_details, conditions, affiliate_url, category:categories(name, slug)")
    .eq("id", id).eq("status", "draft").maybeSingle();
  if (error) throw new Error("No fue posible cargar la vista previa.");
  if (!data || !data.category) notFound();

  const product = {
    title: data.title, slug: data.slug, description: data.description, format: data.format,
    overview: data.overview, image: isCatalogImageUrl(data.image) ? data.image : null,
    imageAlt: data.image_alt, content: data.content, highlights: data.highlights,
    editorialAnalysis: analysisFromProduct(data),
    audience: data.audience, accessDetails: data.access_details, producer: data.producer,
    priceLabel: data.price_label, priceVerifiedOn: data.price_verified_on,
    paymentDetails: data.payment_details, conditions: data.conditions, affiliateUrl: data.affiliate_url,
  };
  const category = data.category;

  return (
    <>
      <div className="admin-preview-banner" role="status"><strong>Vista previa privada del borrador</strong><span>Se muestra la última versión guardada. El enlace comercial está desactivado.</span><Link href={`/admin/productos/${id}`}>Volver al editor</Link></div>
      <CatalogLayout
        breadcrumbs={[{ label: "Categorías", href: "/categorias" }, { label: category.name, href: `/categorias/${category.slug}` }, { label: product.title }]}
        eyebrow={`${category.name.toLocaleUpperCase("es")} / ${product.format.toLocaleUpperCase("es")}`}
        title={product.title}
        description={product.description}
      >
        <ProductPageContent product={product} category={category} preview />
      </CatalogLayout>
    </>
  );
}
