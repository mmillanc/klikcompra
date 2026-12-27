export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <a href="/" className="logo footer-logo" aria-label="KlikCompra, inicio">klik<span>compra</span><i>.</i></a>
          <p>Descubre herramientas y conocimientos<br />para avanzar.</p>
        </div>
        <div className="footer-column">
          <strong>DESCUBRE</strong>
          <a href="/categorias">Categorías</a>
          <a href="/#productos">Productos</a>
          <a href="/buscar">Buscar</a>
          <a href="/guias">Guías</a>
          <a href="/comparativas">Comparativas</a>
          <a href="/#nosotros">Sobre KlikCompra</a>
        </div>
        <div className="footer-column">
          <strong>TE ACOMPAÑAMOS</strong>
          <a href="/como-funciona">Cómo funciona</a>
          <a href="/preguntas-frecuentes">Preguntas frecuentes</a>
          <a href="/contacto">Contacto</a>
        </div>
        <div className="footer-column">
          <strong>INFORMACIÓN</strong>
          <a href="/privacidad">Privacidad</a>
          <a href="/terminos">Términos y afiliación</a>
          <a href="/criterios-editoriales">Criterios editoriales</a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} KlikCompra. Una idea a la vez.</span>
        <span>Algunos enlaces podrán ser de afiliado.</span>
      </div>
    </footer>
  );
}
