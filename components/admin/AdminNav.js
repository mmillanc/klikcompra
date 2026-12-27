"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BookOpen, Boxes, ClipboardList, Columns2, Images, Layers, LayoutDashboard, Settings } from "lucide-react";

const items = [
  { href: "/admin", label: "Resumen", Icon: LayoutDashboard },
  { href: "/admin/productos", label: "Productos", Icon: Boxes },
  { href: "/admin/analisis", label: "Análisis", Icon: ClipboardList },
  { href: "/admin/categorias", label: "Categorías", Icon: Layers },
  { href: "/admin/guias", label: "Guías", Icon: BookOpen },
  { href: "/admin/comparativas", label: "Comparativas", Icon: Columns2 },
  { href: "/admin/clics", label: "Clics de afiliados", Icon: BarChart3 },
  { href: "/admin/imagenes", label: "Imágenes", Icon: Images },
  { href: "/admin/configuracion", label: "Configuración", Icon: Settings },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="admin-nav" aria-label="Administración">
      {items.map(({ href, label, Icon }) => {
        const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
        return <Link key={href} href={href} className={active ? "admin-nav-active" : undefined} aria-current={active ? "page" : undefined}><Icon size={18} aria-hidden="true" /> {label}</Link>;
      })}
    </nav>
  );
}
