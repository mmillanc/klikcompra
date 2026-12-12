import { LayoutDashboard, ArrowUpRight } from "lucide-react";
import { requireAdmin } from "../../../lib/admin-auth";
import { signOut } from "../actions";

export default async function PanelLayout({ children }) {
  await requireAdmin();
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-wordmark" href="/admin">klik<span>compra</span>.</a>
        <p className="admin-sidebar-label">ADMINISTRACIÓN</p>
        <nav aria-label="Administración">
          <a className="admin-nav-active" href="/admin" aria-current="page"><LayoutDashboard size={18} aria-hidden="true" /> Resumen</a>
        </nav>
        <p className="admin-sidebar-note">Un espacio para gestionar tu catálogo con claridad.</p>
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
