import RichContent from "./RichContent";
import Image from "next/image";

export default function CategoryIntro({ category }) {
  if (!category.intro && !category.image) return null;
  return <section className="category-intro">
    {category.image && <div className="category-cover"><Image src={category.image} alt={category.imageAlt || ""} fill sizes="(max-width: 900px) 100vw, 760px" unoptimized={category.image.startsWith("http://127.0.0.1:") || category.image.startsWith("http://localhost:")} /></div>}
    {category.intro && <RichContent content={category.intro} />}
  </section>;
}
