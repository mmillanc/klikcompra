import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import Breadcrumbs from "./Breadcrumbs";

export default function CatalogLayout({ breadcrumbs, eyebrow, title, description, children }) {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="catalog-hero">
          <div className="container">
            <Breadcrumbs items={breadcrumbs} />
            <span className="section-kicker">{eyebrow}</span>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
        </div>
        <div className="container catalog-page-content">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}
