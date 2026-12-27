import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import GuideForm from "../../../../../components/admin/GuideForm";
import ComparisonStatusActions from "../../../../../components/admin/ComparisonStatusActions";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../lib/catalog-images";
import { parseRichContent } from "../../../../../lib/rich-content";
import { comparisonPublicationIssues } from "../../../../../lib/validations/comparisons";
import { saveComparison } from "../../comparison-actions";

export default async function EditComparison({ params, searchParams }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [comparison, categories, products, categoryLinks, productLinks, query] = await Promise.all([
    supabase.from("comparisons").select("id,title,slug,description,content,image,image_alt,meta_title,meta_description,status,updated_at").eq("id", id).maybeSingle(),
    supabase.from("categories").select("id,name,slug,active").order("name"),
    supabase.from("products").select("id,title,status,category:categories(active)").order("title"),
    supabase.from("comparison_categories").select("category_id").eq("comparison_id", id),
    supabase.from("comparison_products").select("product_id").eq("comparison_id", id),
    searchParams,
  ]);
  if ([comparison, categories, products, categoryLinks, productLinks].some((result) => result.error)) return <p className="admin-error" role="alert">No se pudo cargar la comparativa. Comprueba que la migración esté aplicada.</p>;
  if (!comparison.data) notFound();
  const item = { ...comparison.data, category_ids: categoryLinks.data.map((row) => row.category_id), product_ids: productLinks.data.map((row) => row.product_id) };
  const selectedCategories = item.category_ids.map((categoryId) => categories.data.find((category) => category.id === categoryId));
  const selectedProducts = item.product_ids.map((productId) => products.data.find((product) => product.id === productId));
  const visibleProducts = selectedProducts.filter((product) => product?.status === "published" && product.category?.active);
  const issues = query.revision === "1" && item.status === "draft" ? comparisonPublicationIssues(item, selectedCategories, selectedProducts) : [];
  const supported = (!item.image || isCatalogImageUrl(item.image)) && (!item.content || parseRichContent(JSON.stringify(item.content)).success);
  return <>
    <p className="admin-back-link"><Link href="/admin/comparativas">← Volver a comparativas</Link></p>
    <div className="admin-page-heading"><p className="admin-eyebrow">COMPARATIVA EDITORIAL</p><h1>{item.title}</h1><p>{item.status === "draft" ? "Edita el borrador sin afectar el sitio público." : "Gestiona el estado de este contenido."}</p></div>
    {query.estado === item.status && <p className="admin-notice" role="status">{item.status === "published" ? "La comparativa está publicada." : item.status === "archived" ? "La comparativa está archivada." : "La comparativa está en borrador."}</p>}
    {query.error === "estado" && <p className="admin-error" role="alert">No se pudo cambiar el estado. La comparativa puede haber cambiado; recarga y vuelve a revisarla.</p>}
    {item.status === "published" && visibleProducts.length < 2 && <p className="admin-error" role="alert">Esta comparativa no aparece en la web porque tiene menos de dos productos publicados en categorías activas.</p>}
    {item.status === "published" && visibleProducts.length >= 2 && visibleProducts.length < item.product_ids.length && <p className="admin-notice">Algunos productos ya no aparecen en la comparativa. Revisa que el texto editorial siga siendo correcto.</p>}
    {issues.length > 0 && <div className="admin-error" role="alert"><p>Completa y guarda la comparativa antes de publicarla.</p><ul>{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul></div>}
    <ComparisonStatusActions item={item} publiclyVisible={visibleProducts.length >= 2} />
    {item.status === "draft" && (!supported ? <p className="admin-error" role="alert">Esta comparativa contiene imágenes o contenido que el editor no admite.</p> : <GuideForm action={saveComparison.bind(null, id)} guide={item} categories={categories.data} products={products.data} saved={query.guardada === "1"} comparison />)}
  </>;
}
