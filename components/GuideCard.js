import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

export default function GuideCard({ guide }) {
  return (
    <article className="guide-card">
      {guide.image && <div className="guide-card-image"><Image src={guide.image} alt={guide.imageAlt || ""} fill sizes="(max-width: 700px) 100vw, 50vw" unoptimized={guide.image.startsWith("http://127.0.0.1:") || guide.image.startsWith("http://localhost:")} /></div>}
      <span className="section-kicker">GUÍA PRÁCTICA</span>
      <h3><a href={`/guias/${guide.slug}`}>{guide.title}</a></h3>
      <p>{guide.description}</p>
      <a className="text-link" href={`/guias/${guide.slug}`} aria-label={`Leer guía: ${guide.title}`}>Leer guía <ArrowUpRight size={16} /></a>
    </article>
  );
}
