import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

export default function GuideCard({ guide, comparison = false }) {
  const href = `/${comparison ? "comparativas" : "guias"}/${guide.slug}`;
  const label = comparison ? "comparativa" : "guía";
  return (
    <article className="guide-card">
      {guide.image && <div className="guide-card-image"><Image src={guide.image} alt={guide.imageAlt || ""} fill sizes="(max-width: 700px) 100vw, 50vw" unoptimized={guide.image.startsWith("http://127.0.0.1:") || guide.image.startsWith("http://localhost:")} /></div>}
      <span className="section-kicker">{comparison ? "COMPARATIVA" : "GUÍA PRÁCTICA"}</span>
      <h3><a href={href}>{guide.title}</a></h3>
      <p>{guide.description}</p>
      <a className="text-link" href={href} aria-label={`Leer ${label}: ${guide.title}`}>Leer {label} <ArrowUpRight size={16} /></a>
    </article>
  );
}
