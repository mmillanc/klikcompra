import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import ProductForm from "../../../../../components/admin/ProductForm";
import ProductStatusActions from "../../../../../components/admin/ProductStatusActions";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { isCatalogImageUrl } from "../../../../../lib/catalog-images";
import { parseRichContent } from "../../../../../lib/rich-content";
import { publicationIssues } from "../../../../../lib/validations/publication";
import { updateProduct } from "../../catalog-actions";

const fields = "id, title, slug, category_id, description, format, overview, audience, producer, sales_platform, affiliate_url, price_label, price_verified_on, access_details, payment_details, conditions, meta_title, meta_description, featured, status, image, image_alt, content, updated_at";

export default async function EditProduct({ params, searchParams }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [productResult, categoryResult, query] = await Promise.all([
    supabase.from("products").select(fields).eq("id", id).maybeSingle(),
    supabase.from("categories").select("id, name, active").order("name"),
    searchParams,
  ]);
  if (productResult.error || categoryResult.error) {
    return <p className="admin-error" role="alert">No se pudo cargar el producto. Inténtalo nuevamente.</p>;
  }
  if (!productResult.data) notFound();
  const product = productResult.data;
  const supportedContent = !product.content || parseRichContent(JSON.stringify(product.content)).success;
  const supportedImage = !product.image || isCatalogImageUrl(product.image);
  const issues = query.revision === "1" && product.status === "draft"
    ? publicationIssues({ ...product, category: categoryResult.data.find((item) => item.id === product.category_id) }) : [];
  return (
    <>
      <p className="admin-back-link"><Link href="/admin/productos">← Volver a productos</Link></p>
      <div className="admin-page-heading"><p className="admin-eyebrow">FICHA DE PRODUCTO</p><h1>{product.title}</h1><p>{product.status === "draft" ? "Edita tu borrador sin afectar el sitio público." : "Gestiona el estado de este recurso desde aquí."}</p></div>
      {query.estado === product.status && <p className="admin-notice" role="status">{product.status === "published" ? "El producto está publicado." : product.status === "archived" ? "El producto está archivado." : "El producto está en borrador."}</p>}
      {query.error === "estado" && <p className="admin-error" role="alert">No se pudo cambiar el estado. La ficha puede haber cambiado; recarga e inténtalo de nuevo.</p>}
      {issues.length > 0 && <div className="admin-error" role="alert"><p>Completa y guarda la ficha antes de publicarla.</p><ul>{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul></div>}
      <ProductStatusActions product={{ id: product.id, status: product.status, slug: product.slug }} />
      <p className="admin-notice">Añade ventajas, limitaciones y contexto desde <Link href={`/admin/analisis/${id}`}>Análisis editorial</Link>.</p>
      {product.status === "draft" && (!supportedContent || !supportedImage
        ? <p className="admin-error" role="alert">Esta ficha contiene datos de imagen o contenido que el editor todavía no admite. No se modificó el borrador.</p>
        : <ProductForm action={updateProduct.bind(null, id)} categories={categoryResult.data} product={product} saved={query.guardado === "1"} />)}
    </>
  );
}
