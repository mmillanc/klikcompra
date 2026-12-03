import { ArrowUpRight, BriefcaseBusiness, Heart, Lightbulb, Palette } from "lucide-react";

const icons = {
  negocios: BriefcaseBusiness,
  bienestar: Heart,
  creatividad: Palette,
  "desarrollo-personal": Lightbulb,
};

export default function CategoryCard({ category, index }) {
  const Icon = icons[category.slug];

  return (
    <a href={`/categorias/${category.slug}`} className={`category-card category-${(index % 4) + 1}`}>
      <span className="category-icon"><Icon size={23} strokeWidth={1.6} /></span>
      <span className="category-name">{category.name}</span>
      <ArrowUpRight className="category-arrow" size={18} />
    </a>
  );
}
