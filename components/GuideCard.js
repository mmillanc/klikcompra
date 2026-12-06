import { ArrowUpRight } from "lucide-react";

export default function GuideCard({ guide }) {
  return (
    <article className="guide-card">
      <span className="section-kicker">GUÍA PRÁCTICA</span>
      <h3><a href={`/guias/${guide.slug}`}>{guide.title}</a></h3>
      <p>{guide.description}</p>
      <a className="text-link" href={`/guias/${guide.slug}`} aria-label={`Leer guía: ${guide.title}`}>Leer guía <ArrowUpRight size={16} /></a>
    </article>
  );
}
