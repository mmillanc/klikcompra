import { Boxes, BookOpen, Layers } from "lucide-react";
import { requireAdmin } from "../../../lib/admin-auth";

export default async function AdminHome() {
  const { supabase } = await requireAdmin();
  const [products, categories, guides] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("categories").select("*", { count: "exact", head: true }),
    supabase.from("guides").select("*", { count: "exact", head: true }),
  ]);
  const cards = [
    { label: "Productos", result: products, Icon: Boxes },
    { label: "Categorías", result: categories, Icon: Layers },
    { label: "Guías", result: guides, Icon: BookOpen },
  ];

  return (
    <>
      <div className="admin-page-heading"><p className="admin-eyebrow">TU ESPACIO DE TRABAJO</p><h1>Bienvenido a tu panel.</h1><p>Una base para organizar el contenido de KlikCompra.</p></div>
      <div className="admin-stats">
        {cards.map(({ label, result, Icon }) => <div className="admin-stat" key={label}>
          <span className="admin-stat-icon"><Icon size={19} aria-hidden="true" /></span>
          <p>{label} en Supabase</p>
          <strong>{result.error ? "—" : result.count}</strong>
        </div>)}
      </div>
      {cards.some(({ result }) => result.error) && <p className="admin-notice" role="status">No fue posible consultar todos los datos. Comprueba que la migración de Supabase esté aplicada.</p>}
      <section className="admin-stage"><div><p className="admin-eyebrow">PRIMERA ETAPA</p><h2>Preparando el catálogo.</h2><p>El sitio público continúa usando los datos actuales. En los siguientes pasos incorporaremos la edición de productos, categorías, guías e imágenes y su migración a Supabase.</p></div><a href="/" className="admin-stage-link">Ver sitio público <span aria-hidden="true">↗</span></a></section>
    </>
  );
}
