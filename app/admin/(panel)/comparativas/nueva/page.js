import Link from "next/link";
import GuideForm from "../../../../../components/admin/GuideForm";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { saveComparison } from "../../comparison-actions";

export default async function NewComparison() {
  const { supabase } = await requireAdmin();
  const [comparisons, categories, products] = await Promise.all([
    supabase.from("comparisons").select("id").limit(1),
    supabase.from("categories").select("id,name,active").order("name"),
    supabase.from("products").select("id,title,status,category:categories(active)").order("title"),
  ]);
  if (comparisons.error || categories.error || products.error) return <p className="admin-error" role="alert">No se pudo abrir el editor de comparativas. Comprueba que la migración esté aplicada.</p>;
  return <>
    <p className="admin-back-link"><Link href="/admin/comparativas">← Volver a comparativas</Link></p>
    <div className="admin-page-heading"><p className="admin-eyebrow">CONTENIDO EDITORIAL</p><h1>Nueva comparativa.</h1><p>El contenido se guardará como borrador privado.</p></div>
    <GuideForm action={saveComparison.bind(null, null)} categories={categories.data} products={products.data} comparison />
  </>;
}
