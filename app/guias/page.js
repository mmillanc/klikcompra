import CatalogLayout from "../../components/CatalogLayout";
import GuideCard from "../../components/GuideCard";
import { guides } from "../../data/guides";

export const metadata = {
  title: "Guías para aprender y elegir | KlikCompra",
  description: "Consejos prácticos para evaluar cursos y recursos digitales antes de elegir.",
  alternates: { canonical: "/guias" },
};

export default function Guias() {
  return (
    <CatalogLayout breadcrumbs={[{ label: "Guías" }]} canonicalPath="/guias" eyebrow="INFORMACIÓN PARA DECIDIR" title="Guías para dar el siguiente paso." description="Ideas y preguntas prácticas para ayudarte a elegir recursos digitales según tus necesidades.">
      <div className="guide-grid">{guides.map((guide) => <GuideCard key={guide.slug} guide={guide} />)}</div>
    </CatalogLayout>
  );
}
