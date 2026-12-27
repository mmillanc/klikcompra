import Storefront from "../components/Storefront";
import { socialMetadata } from "../data/seo";
import { getPublicCatalog } from "../lib/public-catalog";
import { getPublicGuides } from "../lib/public-guides";
import { getPublicSiteSettings } from "../lib/public-site-settings";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getPublicSiteSettings();
  const title = settings.home_meta_title;
  const description = settings.home_meta_description;
  return { title, description, alternates: { canonical: "/" }, ...socialMetadata({ title, description, path: "/" }) };
}

export default async function Home() {
  const [{ categories, products }, guides, settings] = await Promise.all([getPublicCatalog(), getPublicGuides(), getPublicSiteSettings()]);
  return <Storefront categories={categories} products={products} guides={guides} settings={settings} />;
}
