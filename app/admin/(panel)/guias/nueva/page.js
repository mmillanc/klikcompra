import Link from "next/link";
import GuideForm from "../../../../../components/admin/GuideForm";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { saveGuide } from "../../editorial-actions";

export default async function NewGuide() {
  const { supabase } = await requireAdmin();
  const [categories, products] = await Promise.all([
    supabase.from("categories").select("id,name,active").order("name"),
    supabase.from("products").select("id,title,status").order("title"),
  ]);
  if (categories.error || products.error) return <p className="admin-error" role="alert">No se pudieron cargar las opciones de la guía.</p>;
  return <>
    <p className="admin-back-link"><Link href="/admin/guias">← Volver a guías</Link></p>
    <div className="admin-page-heading"><p className="admin-eyebrow">CONTENIDO EDITORIAL</p><h1>Nueva guía.</h1><p>El contenido se guardará como borrador privado.</p></div>
    <GuideForm action={saveGuide.bind(null, null)} categories={categories.data} products={products.data} />
  </>;
}
