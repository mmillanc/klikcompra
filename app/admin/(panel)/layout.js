import { ArrowUpRight } from "lucide-react";
import AdminNav from "../../../components/admin/AdminNav";
import { requireAdmin } from "../../../lib/admin-auth";
import { signOut } from "../actions";

export default async function PanelLayout({ children }) {
  await requireAdmin();
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-wordmark" href="/admin">klik<span>compra</span>.</a>
        <p className="admin-sidebar-label">ADMINISTRACIÓN</p>
        <AdminNav />
        <p className="admin-sidebar-note">Herramientas para crear recomendaciones útiles y transparentes.</p>
      </aside>
      <div className="admin-main">
        <header className="admin-header">
          <span>Panel de administración</span>
          <div><a href="/">Ver sitio <ArrowUpRight size={15} aria-hidden="true" /></a><form action={signOut}><button type="submit">Cerrar sesión</button></form></div>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
