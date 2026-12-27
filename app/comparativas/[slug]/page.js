import { notFound } from "next/navigation";
import CatalogLayout from "../../../components/CatalogLayout";
import ComparisonProducts from "../../../components/ComparisonProducts";
import GuideArticle from "../../../components/GuideArticle";
import JsonLd from "../../../components/JsonLd";
import { guideDates } from "../../../data/guides";
import { defaultSocialImage, socialMetadata } from "../../../data/seo";
import { siteUrl } from "../../../data/site";
import { getPublicComparison } from "../../../lib/public-comparisons";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const item = await getPublicComparison(slug);
  if (!item) return {};
  const title = item.metaTitle || `${item.title} | KlikCompra`;
  const description = item.metaDescription || item.description;
  return {
    title, description, alternates: { canonical: `/comparativas/${item.slug}` },
    ...socialMetadata({ title, description, path: `/comparativas/${item.slug}`, image: item.image, imageAlt: item.imageAlt, type: "article", ...guideDates(item) }),
  };
}

export default async function Comparativa({ params }) {
  const { slug } = await params;
  const item = await getPublicComparison(slug);
  if (!item) notFound();
  const { publishedAt, updatedAt } = guideDates(item);
  const structuredData = {
    "@context": "https://schema.org", "@type": "Article", headline: item.title, description: item.description,
    mainEntityOfPage: `${siteUrl}/comparativas/${item.slug}`,
    image: item.image?.startsWith("https://") ? item.image : defaultSocialImage.url,
    publisher: { "@id": `${siteUrl}/#organization` },
    ...(publishedAt && { datePublished: publishedAt }), ...(updatedAt && { dateModified: updatedAt }),
  };
  return <CatalogLayout breadcrumbs={[{ label: "Comparativas", href: "/comparativas" }, { label: item.title }]} canonicalPath={`/comparativas/${item.slug}`} eyebrow="COMPARATIVA EDITORIAL" title={item.title} description={item.description}>
    <JsonLd data={structuredData} />
    <GuideArticle guide={item} />
    <ComparisonProducts products={item.products} />
  </CatalogLayout>;
}
