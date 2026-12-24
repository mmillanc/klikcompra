import Image from "next/image";
import { guideDates } from "../data/guides";
import RichContent from "./RichContent";

const dateFormatter = new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default function GuideArticle({ guide }) {
  const { publishedAt, updatedAt } = guideDates(guide);
  return <article className="guide-article">
    {guide.image && <div className="guide-cover"><Image src={guide.image} alt={guide.imageAlt || ""} fill sizes="(max-width: 900px) 100vw, 760px" unoptimized={guide.image.startsWith("http://127.0.0.1:") || guide.image.startsWith("http://localhost:")} /></div>}
    {(publishedAt || updatedAt) && <p className="guide-dates">
      {publishedAt && <span>Publicado: <time dateTime={publishedAt}>{dateFormatter.format(new Date(`${publishedAt}T00:00:00Z`))}</time></span>}
      {updatedAt && <span>Actualizado: <time dateTime={updatedAt}>{dateFormatter.format(new Date(`${updatedAt}T00:00:00Z`))}</time></span>}
    </p>}
    {guide.content ? <RichContent content={guide.content} /> : (guide.sections || []).map((section) => (
      <section className="guide-article-section" key={section.title}>
        <h2>{section.title}</h2>
        {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}
      </section>
    ))}
    <p className="guide-disclosure">KlikCompra puede recibir una comisión por algunos enlaces de afiliado. <a href="/criterios-editoriales">Conoce nuestros criterios editoriales</a>.</p>
  </article>;
}
