export function assemblePublicGuides(examples, published, replacedSlugs) {
  const replaced = new Set(replacedSlugs);
  const publishedSlugs = new Set(published.map((guide) => guide.slug));
  return [...examples.filter((guide) => !replaced.has(guide.slug) && !publishedSlugs.has(guide.slug)), ...published];
}
