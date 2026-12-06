import InfoPage from "../../components/InfoPage";

export const metadata = {
  title: "Cómo funciona | KlikCompra",
  description: "Conoce cómo descubrir productos digitales y qué revisar antes de comprar.",
  alternates: { canonical: "/como-funciona" },
};

export default function ComoFunciona() {
  return (
    <InfoPage eyebrow="CONOCE EL PROCESO" title="Así funciona KlikCompra." intro="Una forma sencilla de descubrir productos digitales, con información clara para que decidas a tu ritmo.">
      <section className="info-section">
        <span className="info-number">01 / DESCUBRE</span>
        <h2>Encuentra algo que conecte contigo.</h2>
        <p>Explora las categorías y revisa las descripciones para conocer cada propuesta. Las fichas identificadas como ejemplos no están disponibles para comprar.</p>
      </section>
      <section className="info-section">
        <span className="info-number">02 / INFÓRMATE</span>
        <h2>Revisa los detalles antes de decidir.</h2>
        <p>Los enlaces de productos podrán dirigirte a Hotmart o a la página del productor. Allí podrás revisar el precio vigente, el contenido, las condiciones de acceso y la política de devolución aplicable antes de comprar.</p>
      </section>
      <section className="info-section">
        <span className="info-number">03 / ELIGE</span>
        <h2>La compra se realiza fuera de KlikCompra.</h2>
        <p>En el modelo de afiliación previsto, el proceso de pago se realiza en la plataforma indicada en el enlace, no en KlikCompra. El acceso al producto y la atención posterior dependen de las condiciones de la plataforma y del productor.</p>
      </section>
      <section className="info-section">
        <h2>Una nota sobre afiliación</h2>
        <p>Algunos enlaces podrán ser de afiliado. Esto significa que KlikCompra podría recibir una comisión si realizas una compra a través de ellos. Revisa siempre el precio y las condiciones mostrados antes de confirmar tu compra.</p>
      </section>
    </InfoPage>
  );
}
