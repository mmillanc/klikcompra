import InfoPage from "../../components/InfoPage";

export const metadata = {
  title: "Términos y afiliación | KlikCompra",
  description: "Información preliminar sobre el uso de KlikCompra y los enlaces de afiliado.",
  robots: { index: false, follow: true },
};

export default function Terminos() {
  return (
    <InfoPage eyebrow="INFORMACIÓN TRANSPARENTE" title="Términos y afiliación." intro="Lo que conviene saber sobre el contenido del sitio y sus futuros enlaces de afiliado." notice="Este texto es preliminar y no sustituye los términos definitivos. Debe completarse con los datos del responsable y revisarse según la operación real y la normativa aplicable antes de publicar.">
      <section className="info-section"><h2>Una vitrina en desarrollo</h2><p>El catálogo actual es una demostración: sus productos, nombres y descripciones son ilustrativos y no constituyen ofertas disponibles para su compra.</p></section>
      <section className="info-section"><h2>Enlaces de afiliado</h2><p>En el futuro, KlikCompra podrá incluir enlaces de afiliado y recibir una comisión por compras realizadas a través de ellos. Antes de comprar, consulta el precio y las condiciones en la página de destino.</p></section>
      <section className="info-section"><h2>Productos y plataformas externas</h2><p>Los detalles de cada producto, su pago, entrega, soporte y posibles devoluciones se regirán por las condiciones informadas por el productor y la plataforma correspondiente, además de los derechos que establezca la normativa aplicable.</p></section>
      <section className="info-section"><h2>Responsable del sitio</h2><p>La identificación del responsable y los medios de contacto se incorporarán antes de la publicación comercial.</p></section>
    </InfoPage>
  );
}
