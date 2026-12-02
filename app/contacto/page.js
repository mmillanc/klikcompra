import InfoPage from "../../components/InfoPage";

export const metadata = {
  title: "Contacto | KlikCompra",
  description: "Información de contacto y orientación sobre compras realizadas en Hotmart.",
};

export default function Contacto() {
  return (
    <InfoPage eyebrow="HABLEMOS" title="Estamos para ayudarte." intro="Sabemos que contar con orientación es importante cuando eliges un producto digital." notice="El canal de contacto directo de KlikCompra aún no está habilitado. Publicaremos aquí los datos reales cuando estén disponibles.">
      <section className="info-section"><h2>¿Tienes una consulta sobre una compra?</h2><p>Si ya compraste un producto en Hotmart, revisa los datos de contacto y soporte incluidos en tu confirmación de compra. También puedes acudir al <a href="https://help.hotmart.com/es" target="_blank" rel="noopener noreferrer">centro de ayuda de Hotmart</a> para recibir orientación.</p></section>
      <section className="info-section"><h2>¿Aún estás explorando?</h2><p>Nuestra página de <a href="/preguntas-frecuentes">preguntas frecuentes</a> explica qué revisar sobre el pago, el acceso y las devoluciones antes de comprar.</p></section>
    </InfoPage>
  );
}
