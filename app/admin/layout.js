import "./admin.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Administración | KlikCompra",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return children;
}
