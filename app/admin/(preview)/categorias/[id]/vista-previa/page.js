import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import CatalogLayout from "../../../../../../components/CatalogLayout";
import CategoryIntro from "../../../../../../components/CategoryIntro";
import { requireAdmin } from "../../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../../lib/catalog-images";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function CategoryPreview({ params }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const { data: category, error } = await supabase.from("categories").select("name,slug,description,intro,image,image_alt").eq("id", id).maybeSingle();
  if (error) throw new Error("No fue posible cargar la vista previa.");
  if (!category) notFound();
  return <>
    <div className="admin-preview-banner" role="status"><strong>Vista previa privada de la categoría</strong><span>Se muestra la última versión guardada; las recomendaciones relacionadas no se incluyen aquí.</span><Link href={`/admin/categorias/${id}`}>Volver al editor</Link></div>
    <CatalogLayout breadcrumbs={[{ label: "Categorías", href: "/categorias" }, { label: category.name }]} eyebrow="EXPLORA POR CATEGORÍA" title={category.name} description={category.description}>
      <CategoryIntro category={{ ...category, image: isCatalogImageUrl(category.image) ? category.image : null, imageAlt: category.image_alt }} />
      <div className="section-heading"><div><span className="section-kicker">UNA SELECCIÓN PARA TI</span><h2>Ideas para descubrir.</h2><p>Explora los recursos de esta categoría.</p></div></div>
    </CatalogLayout>
  </>;
}
