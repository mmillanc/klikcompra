import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import ProductAnalysisForm from "../../../../../components/admin/ProductAnalysisForm";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { analysisFromProduct, canEditProductAnalysis } from "../../../../../lib/editorial-analysis";
import { saveProductAnalysis } from "../../analisis-actions";

export default async function EditProductAnalysis({ params, searchParams }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [{ data: product, error }, query] = await Promise.all([
    supabase.from("products").select("id,title,slug,status,updated_at,benefits,audience,evaluation").eq("id", id).maybeSingle(),
    searchParams,
  ]);
  if (error) return <p className="admin-error" role="alert">No se pudo cargar el análisis. Inténtalo nuevamente.</p>;
  if (!product) notFound();
  return <>
    <p className="admin-back-link"><Link href="/admin/analisis">← Volver a análisis</Link></p>
    <div className="admin-page-heading"><p className="admin-eyebrow">ANÁLISIS EDITORIAL</p><h1>{product.title}</h1><p>Información para orientar la elección, no una promesa de resultados.</p></div>
    {product.status !== "draft" ? <div className="admin-notice">Para editar el análisis, primero retira el producto a borrador desde <Link href={`/admin/productos/${id}`}>su ficha</Link>.</div>
      : !canEditProductAnalysis(product) ? <p className="admin-error" role="alert">El análisis contiene datos que este editor todavía no admite. No se modificó el producto.</p>
        : <ProductAnalysisForm action={saveProductAnalysis.bind(null, id)} analysis={analysisFromProduct(product)} productId={id} revision={product.updated_at} saved={query.guardado === "1"} />}
  </>;
}
