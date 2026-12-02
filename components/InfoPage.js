import { ArrowLeft, ArrowUpRight } from "lucide-react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

export default function InfoPage({ eyebrow, title, intro, notice, children }) {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="info-hero">
          <div className="container">
            <a className="back-link" href="/"><ArrowLeft size={15} /> Volver al inicio</a>
            <span className="section-kicker">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{intro}</p>
            <span className="info-hero-mark" aria-hidden="true">✳</span>
          </div>
        </div>
        <div className="container info-layout">
          <div className="info-content">
            {notice && <div className="draft-notice"><strong>Información en preparación</strong><p>{notice}</p></div>}
            {children}
          </div>
          <aside className="info-aside">
            <span className="section-kicker">ESTAMOS AQUÍ PARA ORIENTARTE</span>
            <h2>Las buenas decisiones empiezan con información.</h2>
            <p>Explora las respuestas a las dudas más comunes sobre los productos digitales y el proceso de compra.</p>
            <a href="/preguntas-frecuentes">Ir a preguntas frecuentes <ArrowUpRight size={16} /></a>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
