import InfoPage from "../../components/InfoPage";

export const metadata = {
  title: "Criterios editoriales | KlikCompra",
  description: "Conoce los criterios que orientan la presentación de productos y la transparencia de los enlaces de afiliado en KlikCompra.",
  alternates: { canonical: "/criterios-editoriales" },
};

export default function CriteriosEditoriales() {
  return (
    <InfoPage eyebrow="CÓMO QUEREMOS INFORMAR" title="Criterios editoriales." intro="Queremos ayudarte a evaluar recursos digitales con información clara, no solo mostrar enlaces de compra.">
      <section className="info-section">
        <h2>Qué buscamos revisar</h2>
        <p>Al incorporar productos reales, consideraremos la claridad del contenido y la oferta, la información disponible sobre el productor, la utilidad para el público y la relación entre el precio y lo que incluye. También buscaremos aclarar las condiciones de acceso, soporte y devolución informadas por la plataforma o el productor.</p>
      </section>
      <section className="info-section">
        <h2>Información que puedes comprobar</h2>
        <p>Las fichas deben distinguir los datos conocidos de aquellos que aún faltan. Los precios y condiciones pueden cambiar: consulta siempre la página oficial antes de decidir. No presentaremos una experiencia de uso como propia si no ocurrió.</p>
      </section>
      <section className="info-section">
        <h2>Afiliación y transparencia</h2>
        <p>Algunos enlaces pueden generar una comisión para KlikCompra. La comisión no convierte una oferta en adecuada para todas las personas ni sustituye la revisión de sus condiciones. Los enlaces de afiliado se identifican junto al acceso a la plataforma de venta.</p>
      </section>
      <section className="info-section">
        <h2>Estado actual del catálogo</h2>
        <p>Las fichas marcadas como ejemplos son demostraciones y no corresponden a productos evaluados ni disponibles para comprar. Estos criterios describen el enfoque previsto para el catálogo real; no afirman que ya se haya revisado un producto de ejemplo.</p>
      </section>
    </InfoPage>
  );
}
