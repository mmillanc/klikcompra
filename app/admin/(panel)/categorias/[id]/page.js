import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import CategoryEditForm from "../../../../../components/admin/CategoryEditForm";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../lib/catalog-images";
import { parseRichContent } from "../../../../../lib/rich-content";
import { updateCategory } from "../../editorial-actions";

export default async function EditCategory({ params, searchParams }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [{ data, error }, query] = await Promise.all([
    supabase.from("categories").select("id,name,slug,description,active,image,image_alt,intro,meta_title,meta_description").eq("id", id).maybeSingle(), searchParams,
  ]);
  if (error) return <p className="admin-error" role="alert">No se pudo cargar la categoría. Comprueba que la migración esté aplicada.</p>;
  if (!data) notFound();
  const supported = (!data.image || isCatalogImageUrl(data.image)) && (!data.intro || parseRichContent(JSON.stringify(data.intro)).success);
  return <>
    <p className="admin-back-link"><Link href="/admin/categorias">← Volver a categorías</Link></p>
    <div className="admin-page-heading"><p className="admin-eyebrow">CATEGORÍA</p><h1>{data.name}</h1><p>Edita su presentación y contenido.</p></div>
    {!supported ? <p className="admin-error" role="alert">La categoría contiene imágenes o contenido que el editor no admite.</p> : <CategoryEditForm action={updateCategory.bind(null, id)} category={data} saved={query.guardada === "1"} />}
  </>;
}
