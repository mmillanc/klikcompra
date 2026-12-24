import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import GuideForm from "../../../../../components/admin/GuideForm";
import GuideStatusActions from "../../../../../components/admin/GuideStatusActions";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../lib/catalog-images";
import { parseRichContent } from "../../../../../lib/rich-content";
import { guidePublicationIssues } from "../../../../../lib/validations/editorial";
import { saveGuide } from "../../editorial-actions";

export default async function EditGuide({ params, searchParams }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [guide, categories, products, categoryLinks, productLinks, legacy, query] = await Promise.all([
    supabase.from("guides").select("id,title,slug,description,content,image,image_alt,meta_title,meta_description,status").eq("id", id).maybeSingle(),
    supabase.from("categories").select("id,name,slug,active").order("name"),
    supabase.from("products").select("id,title,status").order("title"),
    supabase.from("guide_categories").select("category_id").eq("guide_id", id),
    supabase.from("product_guides").select("product_id").eq("guide_id", id),
    supabase.from("legacy_guide_migrations").select("slug,replaced_at").eq("guide_id", id).maybeSingle(),
    searchParams,
  ]);
  if ([guide, categories, products, categoryLinks, productLinks, legacy].some((result) => result.error)) return <p className="admin-error" role="alert">No se pudo cargar la guía. Comprueba que la migración esté aplicada.</p>;
  if (!guide.data) notFound();
  const item = { ...guide.data, category_ids: categoryLinks.data.map((row) => row.category_id), product_ids: productLinks.data.map((row) => row.product_id), legacy_source_slug: legacy.data?.slug, legacy_replaced_at: legacy.data?.replaced_at };
  const selectedCategories = categories.data.filter((category) => item.category_ids.includes(category.id));
  const issues = query.revision === "1" && item.status === "draft" ? guidePublicationIssues(item, selectedCategories) : [];
  const supported = (!item.image || isCatalogImageUrl(item.image)) && (!item.content || parseRichContent(JSON.stringify(item.content)).success);
  return <>
    <p className="admin-back-link"><Link href="/admin/guias">← Volver a guías</Link></p>
    <div className="admin-page-heading"><p className="admin-eyebrow">GUÍA EDITORIAL</p><h1>{item.title}</h1><p>{item.status === "draft" ? "Edita el borrador sin afectar el sitio público." : "Gestiona el estado de este contenido."}</p></div>
    {query.estado === item.status && <p className="admin-notice" role="status">{item.status === "published" ? "La guía está publicada." : item.status === "archived" ? "La guía está archivada." : "La guía está en borrador."}</p>}
    {query.importada === "1" && <p className="admin-notice" role="status">La guía existente está preparada para revisión. No se ha publicado; activa sus cuatro categorías originales antes de publicarla por primera vez.</p>}
    {query.error === "estado" && <p className="admin-error" role="alert">No se pudo cambiar el estado. La guía puede haber cambiado; recarga e inténtalo nuevamente.</p>}
    {issues.length > 0 && <div className="admin-error" role="alert"><p>Completa y guarda la guía antes de publicarla.</p><ul>{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul></div>}
    <GuideStatusActions guide={item} />
    {item.status === "draft" && (!supported ? <p className="admin-error" role="alert">Esta guía contiene imágenes o contenido que el editor no admite.</p> : <GuideForm action={saveGuide.bind(null, id)} guide={item} categories={categories.data} products={products.data} saved={query.guardada === "1"} />)}
  </>;
}
