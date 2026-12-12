import Storefront from "../components/Storefront";
import { socialMetadata } from "../data/seo";

export const metadata = {
  alternates: { canonical: "/" },
  ...socialMetadata({
    title: "KlikCompra | Herramientas y conocimientos para avanzar",
    description: "Descubre cursos, herramientas y recursos digitales para aprender, desarrollar tus habilidades y avanzar.",
    path: "/",
  }),
};

export default function Home() {
  return <Storefront />;
}
