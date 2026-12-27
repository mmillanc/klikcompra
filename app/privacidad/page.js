import InfoPage from "../../components/InfoPage";

export const metadata = {
  title: "Privacidad | KlikCompra",
  description: "Información preliminar sobre privacidad en KlikCompra.",
  robots: { index: false, follow: true },
};

export default function Privacidad() {
  return (
    <InfoPage eyebrow="TU INFORMACIÓN IMPORTA" title="Privacidad." intro="Queremos que entiendas qué información puede compartirse mientras navegas." notice="Esta página es un borrador, no una política de privacidad definitiva. Antes de publicar el sitio debe completarse con los datos del responsable, los servicios utilizados y las prácticas reales, y revisarse conforme a la normativa aplicable.">
      <section className="info-section"><h2>Responsable y contacto</h2><p>Los datos de la persona o entidad responsable del sitio y su canal de contacto están pendientes de definición.</p></section>
      <section className="info-section"><h2>Servicios de terceros</h2><p>Esta versión de muestra utiliza imágenes de Unsplash, que el optimizador del sitio obtiene desde ese proveedor. La infraestructura de alojamiento y los servicios externos pueden tratar datos técnicos; sus prácticas deben revisarse antes de publicar. Si visitas una página externa, también se aplicarán sus propias políticas.</p></section>
      <section className="info-section"><h2>Compras y enlaces externos</h2><p>Los productos de ejemplo no recogen información de pago. Los enlaces de afiliado pueden llevarte a Hotmart u otras plataformas; revisa sus políticas de privacidad y las condiciones de la página de destino antes de entregar tus datos.</p></section>
      <section className="info-section"><h2>Medición de enlaces</h2><p>Al pulsar un enlace de afiliado, KlikCompra puede registrar un recuento agregado por producto y día UTC para conocer el interés en sus recursos. Esta medición no guarda direcciones IP, identificadores de visitantes ni datos del navegador en esos recuentos, y no usa cookies de medición. Respeta las señales Global Privacy Control y Do Not Track del navegador. El alojamiento y las plataformas externas pueden tratar datos técnicos conforme a sus propias prácticas.</p></section>
      <section className="info-section"><h2>Información pendiente</h2><p>La versión definitiva deberá describir, según corresponda, las finalidades del tratamiento, cookies y tecnologías utilizadas, plazos de conservación, terceros involucrados y mecanismos para ejercer tus derechos.</p></section>
    </InfoPage>
  );
}
