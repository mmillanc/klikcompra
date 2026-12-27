import CatalogLayout from "../../components/CatalogLayout";
import GuideCard from "../../components/GuideCard";
import { getPublicComparisons } from "../../lib/public-comparisons";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const comparisons = await getPublicComparisons();
  return {
    title: "Comparativas para elegir | KlikCompra",
    description: "Compara recursos digitales y conoce sus ventajas y limitaciones antes de elegir.",
    alternates: { canonical: "/comparativas" },
    ...(!comparisons.length && { robots: { index: false, follow: true } }),
  };
}

export default async function Comparativas() {
  const comparisons = await getPublicComparisons();
  return <CatalogLayout breadcrumbs={[{ label: "Comparativas" }]} canonicalPath="/comparativas" eyebrow="ELIGE CON INFORMACIÓN" title="Compara antes de decidir." description="Explora alternativas y revisa sus ventajas y limitaciones según lo que necesitas.">
    {comparisons.length ? <div className="guide-grid">{comparisons.map((comparison) => <GuideCard key={comparison.slug} guide={comparison} comparison />)}</div>
      : <div className="empty-state"><p>Todavía no hay comparativas publicadas.</p><a className="text-link" href="/guias">Explorar guías para elegir</a></div>}
  </CatalogLayout>;
}
