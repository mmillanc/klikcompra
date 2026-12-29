import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import CategoryEditForm from "../../../../../components/admin/CategoryEditForm";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../lib/catalog-images";
import { parseRichContent } from "../../../../../lib/rich-content";
import { categoryDraftSchemaMissing } from "../../../../../lib/category-drafts";
import { storedCategoryDraft } from "../../../../../lib/validations/editorial";
import { publishCategoryDraft, saveCategoryDraft, updateCategoryBeforeMigration } from "../../editorial-actions";

export default async function EditCategory({ params, searchParams }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [category, draft, query] = await Promise.all([
    supabase.from("categories").select("id,name,slug,description,active,image,image_alt,intro,meta_title,meta_description,updated_at").eq("id", id).maybeSingle(),
    supabase.from("category_drafts").select("content,base_updated_at,updated_at,dirty").eq("category_id", id).maybeSingle(),
    searchParams,
  ]);
  const legacy = categoryDraftSchemaMissing(draft.error);
  if (category.error || (draft.error && !legacy)) return <p className="admin-error" role="alert">No se pudo cargar el editor de categorías. Inténtalo nuevamente.</p>;
  if (!category.data) notFound();
  const data = category.data;
  const draftContent = draft.data ? storedCategoryDraft(draft.data.content) : null;
  const supported = (!data.image || isCatalogImageUrl(data.image)) && (!data.intro || parseRichContent(JSON.stringify(data.intro)).success)
    && (!draft.data || Boolean(draftContent));
  const stale = Boolean(draft.data && draft.data.base_updated_at !== data.updated_at);
  const editing = { ...data, ...(draftContent || {}) };
  return <>
    <p className="admin-back-link"><Link href="/admin/categorias">← Volver a categorías</Link></p>
    <div className="admin-page-heading"><p className="admin-eyebrow">CATEGORÍA</p><h1>{data.name}</h1><p>Edita su presentación y contenido.</p></div>
    <p className="admin-notice">Versión actual: {data.active ? "activa y visible públicamente" : "inactiva"}. {legacy ? "Los borradores aún no están activos: los cambios se aplican directamente al guardar." : "Los cambios del formulario solo se aplican después de guardar y publicar el borrador."}</p>
    {query.creada === "1" && <p className="admin-notice" role="status">{legacy ? "Categoría creada inactiva." : "Categoría creada inactiva. Prepara su borrador antes de activarla."}</p>}
    {query.publicada === "1" && <p className="admin-notice" role="status">Los cambios guardados se aplicaron a la categoría.</p>}
    {query.error === "publicacion" && <p className="admin-error" role="alert">No se pudieron aplicar los cambios. La categoría o el borrador pueden haber cambiado; recarga y revísalos.</p>}
    {query.error === "identificador" && <p className="admin-error" role="alert">Otra categoría ya utiliza ese identificador. Cambia el borrador y vuelve a guardarlo.</p>}
    {stale && <div className="admin-error" role="alert">
      <p>La versión actual cambió desde que se preparó este borrador. <Link href={`/admin/categorias/${id}/vista-previa?version=actual`} target="_blank" rel="noopener noreferrer">Revísala</Link> antes de volver a guardar el borrador: al aplicarlo reemplazará los cambios de la versión actual.</p>
      <p>Identificador actual: /{data.slug}. Título SEO actual: {data.meta_title || "Sin definir"}. Descripción SEO actual: {data.meta_description || "Sin definir"}.</p>
    </div>}
    {draft.data?.dirty && supported && !stale && <section className="admin-list-panel admin-publication">
      <div><h2>Aplicar borrador</h2><p>Se aplicará solo la última versión guardada. Si el borrador desactiva la categoría, sus productos dejan de mostrarse.</p></div>
      <form action={publishCategoryDraft.bind(null, id)}><input type="hidden" name="category_revision" value={data.updated_at} /><input type="hidden" name="draft_revision" value={draft.data.updated_at} /><button type="submit" className="admin-button">Aplicar cambios guardados</button></form>
    </section>}
    {!supported ? <p className="admin-error" role="alert">La categoría o el borrador contienen imágenes o contenido que este editor no admite. No se modificaron.</p>
      : <CategoryEditForm action={(legacy ? updateCategoryBeforeMigration : saveCategoryDraft).bind(null, id)} category={editing} categoryRevision={data.updated_at} draftRevision={draft.data?.updated_at || ""} saved={query.guardada === "1"} legacy={legacy} />}
  </>;
}
