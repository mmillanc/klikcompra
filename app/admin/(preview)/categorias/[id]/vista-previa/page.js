import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import CatalogLayout from "../../../../../../components/CatalogLayout";
import CategoryIntro from "../../../../../../components/CategoryIntro";
import { requireAdmin } from "../../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../../lib/catalog-images";
import { categoryDraftSchemaMissing } from "../../../../../../lib/category-drafts";
import { storedCategoryDraft } from "../../../../../../lib/validations/editorial";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function CategoryPreview({ params, searchParams }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [category, draft, query] = await Promise.all([
    supabase.from("categories").select("name,slug,description,intro,image,image_alt").eq("id", id).maybeSingle(),
    supabase.from("category_drafts").select("content").eq("category_id", id).maybeSingle(),
    searchParams,
  ]);
  if (category.error || (draft.error && !categoryDraftSchemaMissing(draft.error))) throw new Error("No fue posible cargar la vista previa.");
  if (!category.data) notFound();
  const useDraft = query.version !== "actual" && Boolean(draft.data);
  const display = useDraft ? storedCategoryDraft(draft.data.content) : category.data;
  if (!display) return <p className="admin-error" role="alert">El borrador contiene datos que esta vista no admite.</p>;
  return <>
    <div className="admin-preview-banner" role="status"><strong>Vista previa privada de la categoría</strong><span>Se muestra {useDraft ? "el último borrador guardado" : "la versión actual"}; las recomendaciones relacionadas no se incluyen aquí.</span><Link href={`/admin/categorias/${id}`}>Volver al editor</Link></div>
    <CatalogLayout breadcrumbs={[{ label: "Categorías", href: "/categorias" }, { label: display.name }]} eyebrow="EXPLORA POR CATEGORÍA" title={display.name} description={display.description}>
      <CategoryIntro category={{ ...display, image: isCatalogImageUrl(display.image) ? display.image : null, imageAlt: display.image_alt }} />
      <div className="section-heading"><div><span className="section-kicker">UNA SELECCIÓN PARA TI</span><h2>Ideas para descubrir.</h2><p>Explora los recursos de esta categoría.</p></div></div>
    </CatalogLayout>
  </>;
}
