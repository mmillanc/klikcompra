import InfoPage from "../../components/InfoPage";
import { getPublicSiteSettings } from "../../lib/public-site-settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contacto | KlikCompra",
  description: "Información de contacto y orientación sobre compras realizadas en Hotmart.",
  alternates: { canonical: "/contacto" },
};

export default async function Contacto() {
  const settings = await getPublicSiteSettings();
  const responsible = settings.contact_responsible;
  const rawEmail = settings.contact_email;
  const email = /^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(rawEmail) ? rawEmail : "";
  const notice = !email && !responsible
    ? "El canal de contacto y la identificación del responsable aún no están disponibles."
    : !email ? "El canal de contacto directo aún no está disponible."
      : !responsible ? "La identificación del responsable del sitio aún está pendiente." : undefined;
  return (
    <InfoPage eyebrow="HABLEMOS" title="Estamos para ayudarte." intro="Sabemos que contar con orientación es importante cuando eliges un producto digital." notice={notice}>
      {(email || responsible) && <section className="info-section"><h2>Contacto de KlikCompra</h2>{responsible && <p>Responsable: {responsible}</p>}{email && <p>Correo: <a href={`mailto:${email}`}>{email}</a></p>}</section>}
      <section className="info-section"><h2>¿Tienes una consulta sobre una compra?</h2><p>Si ya compraste un producto en Hotmart, revisa los datos de contacto y soporte incluidos en tu confirmación de compra. También puedes acudir al <a href="https://help.hotmart.com/es" target="_blank" rel="noopener noreferrer">centro de ayuda de Hotmart</a> para recibir orientación.</p></section>
      <section className="info-section"><h2>¿Aún estás explorando?</h2><p>Nuestra página de <a href="/preguntas-frecuentes">preguntas frecuentes</a> explica qué revisar sobre el pago, el acceso y las devoluciones antes de comprar.</p></section>
    </InfoPage>
  );
}
