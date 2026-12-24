import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

export default function CategoryCard({ category, index }) {
  return (
    <a href={`/categorias/${category.slug}`} className={`category-card category-${(index % 4) + 1}`}>
      {category.image && <Image className="category-image" src={category.image} alt="" fill sizes="(max-width: 900px) 50vw, 25vw" unoptimized={category.image.startsWith("http://127.0.0.1:") || category.image.startsWith("http://localhost:")} />}
      <span className="category-name">{category.name}</span>
      <ArrowUpRight className="category-arrow" size={18} aria-hidden="true" />
    </a>
  );
}
