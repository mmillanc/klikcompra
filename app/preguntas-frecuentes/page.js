import InfoPage from "../../components/InfoPage";

export const metadata = {
  title: "Preguntas frecuentes | KlikCompra",
  description: "Respuestas sobre productos digitales, afiliación, compras y devoluciones.",
  alternates: { canonical: "/preguntas-frecuentes" },
};

export default function PreguntasFrecuentes() {
  return (
    <InfoPage eyebrow="ESTAMOS PARA ORIENTARTE" title="Preguntas frecuentes." intro="Respuestas claras para que sepas qué esperar antes de elegir un producto digital.">
      <section className="info-section"><h2>¿Qué es KlikCompra?</h2><p>Es una vitrina en desarrollo para descubrir cursos y otros recursos digitales. Los productos identificados como ejemplos no están disponibles para comprar.</p></section>
      <section className="info-section"><h2>¿Dónde se realiza la compra?</h2><p>Los enlaces podrán llevarte a Hotmart o a la página indicada por el productor. Revisa la plataforma de destino y sus condiciones antes de pagar.</p></section>
      <section className="info-section"><h2>¿KlikCompra recibe una comisión?</h2><p>Algunos enlaces podrán ser de afiliado. Si compras a través de ellos, KlikCompra podría recibir una comisión. El precio y las condiciones aplicables serán los que se muestren en la página de compra.</p></section>
      <section className="info-section"><h2>¿Cómo accedo al producto?</h2><p>La forma de entrega y acceso depende de cada producto. Antes de comprar, consulta la información del productor y de la plataforma de venta; después de comprar, revisa la confirmación que recibas.</p></section>
      <section className="info-section"><h2>¿Qué ocurre si quiero solicitar una devolución?</h2><p>Las condiciones y plazos dependen del producto, la plataforma y la normativa aplicable. Revísalos antes de comprar y, si necesitas ayuda, consulta el soporte indicado en tu comprobante o el <a href="https://help.hotmart.com/es" target="_blank" rel="noopener noreferrer">centro de ayuda de Hotmart</a> si tu compra se hizo allí.</p></section>
      <section className="info-section"><h2>¿Cómo puedo contactar a KlikCompra?</h2><p>El canal de contacto de KlikCompra está en preparación. Puedes consultar el estado en nuestra <a href="/contacto">página de contacto</a>. Para una compra realizada en otra plataforma, utiliza también los canales de soporte indicados por esa plataforma o el productor.</p></section>
    </InfoPage>
  );
}
