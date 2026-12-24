import CatalogLayout from "../../components/CatalogLayout";
import GuideCard from "../../components/GuideCard";
import { getPublicGuides } from "../../lib/public-guides";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Guías para aprender y elegir | KlikCompra",
  description: "Consejos prácticos para evaluar cursos y recursos digitales antes de elegir.",
  alternates: { canonical: "/guias" },
};

export default async function Guias() {
  const guides = await getPublicGuides();
  return (
    <CatalogLayout breadcrumbs={[{ label: "Guías" }]} canonicalPath="/guias" eyebrow="INFORMACIÓN PARA DECIDIR" title="Guías para dar el siguiente paso." description="Ideas y preguntas prácticas para ayudarte a elegir recursos digitales según tus necesidades.">
      <div className="guide-grid">{guides.map((guide) => <GuideCard key={guide.slug} guide={guide} />)}</div>
    </CatalogLayout>
  );
}
