import Link from "next/link";
import ProductForm from "../../../../../components/admin/ProductForm";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { createProduct } from "../../catalog-actions";

export default async function NewProduct() {
  const { supabase } = await requireAdmin();
  const { data: categories, error } = await supabase.from("categories").select("id, name, active").order("name");
  return (
    <>
      <p className="admin-back-link"><Link href="/admin/productos">← Volver a productos</Link></p>
      <div className="admin-page-heading"><p className="admin-eyebrow">NUEVA RECOMENDACIÓN</p><h1>Crear borrador</h1><p>Comienza con lo que sabes; podrás completar la ficha más adelante.</p></div>
      {error ? <p className="admin-error" role="alert">No se pudieron consultar las categorías. Inténtalo nuevamente.</p> : <>
        {categories.length === 0 && <p className="admin-notice">Para guardar un producto necesitas primero <Link href="/admin/categorias">crear una categoría</Link>.</p>}
        <ProductForm action={createProduct} categories={categories} />
      </>}
    </>
  );
}
