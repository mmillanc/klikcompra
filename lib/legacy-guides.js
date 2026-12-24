import { categories } from "../data/catalog.js";
import { guides } from "../data/guides.js";

const paragraph = (text) => ({ type: "paragraph", content: [{ type: "text", text }] });

export function legacyGuideImport(slug) {
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) return null;
  const relatedCategories = guide.categorySlugs.map((categorySlug) => categories.find((category) => category.slug === categorySlug));
  if (relatedCategories.some((category) => !category)) return null;
  const content = [];
  for (const section of guide.sections) {
    content.push({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: section.title }] });
    for (const text of section.paragraphs || []) content.push(paragraph(text));
    if (section.items?.length) content.push({
      type: "bulletList",
      content: section.items.map((text) => ({ type: "listItem", content: [paragraph(text)] })),
    });
  }
  return {
    guide: { slug: guide.slug, title: guide.title, description: guide.description, content: { type: "doc", content } },
    categories: relatedCategories.map(({ slug: categorySlug, name, description, topics }) => ({ slug: categorySlug, name, description, topics })),
  };
}
