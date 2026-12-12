import { LockKeyhole, ArrowLeft } from "lucide-react";
import { signIn } from "../actions";
import { supabaseConfig } from "../../../lib/supabase/config";

export default async function AdminLogin({ searchParams }) {
  const { error } = await searchParams;
  const configured = Boolean(supabaseConfig());
  return (
    <main className="admin-login">
      <div className="admin-login-inner">
        <a className="admin-wordmark" href="/">klik<span>compra</span>.</a>
        <div className="admin-login-card">
          <span className="admin-login-icon"><LockKeyhole size={22} aria-hidden="true" /></span>
          <p className="admin-eyebrow">ACCESO PRIVADO</p>
          <h1>Administración</h1>
          <p className="admin-login-copy">Ingresa con la cuenta autorizada para gestionar KlikCompra.</p>
          {!configured && <p className="admin-notice" role="status">El acceso aún no está configurado. Completa las variables de Supabase para continuar.</p>}
          {configured && error === "acceso" && <p className="admin-error" role="alert">No se pudo iniciar sesión o la cuenta no tiene acceso. Revisa tus datos e inténtalo nuevamente.</p>}
          <form action={signIn} className="admin-login-form">
            <label htmlFor="admin-email">Correo electrónico</label>
            <input id="admin-email" name="email" type="email" autoComplete="username" maxLength={320} required disabled={!configured} />
            <label htmlFor="admin-password">Contraseña</label>
            <input id="admin-password" name="password" type="password" autoComplete="current-password" maxLength={1024} required disabled={!configured} />
            <button type="submit" disabled={!configured}>Iniciar sesión</button>
          </form>
        </div>
        <a className="admin-back" href="/"><ArrowLeft size={16} aria-hidden="true" /> Volver al sitio</a>
      </div>
    </main>
  );
}
