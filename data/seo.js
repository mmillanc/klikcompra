import { siteUrl } from "./site.js";

export const defaultSocialImage = {
  url: `${siteUrl}/brand/social.png`,
  width: 1200,
  height: 630,
  alt: "KlikCompra: descubre herramientas y conocimientos para avanzar",
};

export function socialMetadata({ title, description, path, image, imageAlt, type = "website", publishedAt, updatedAt }) {
  let socialImage = defaultSocialImage;
  if (typeof image === "string" && ((image.startsWith("/") && !image.startsWith("//")) || /^https:\/\//i.test(image))) {
    try {
      const url = new URL(image, siteUrl);
      if (url.protocol === "https:" && !url.username && !url.password) {
        socialImage = { url: url.href, alt: imageAlt || title };
      }
    } catch {
      // Keep the default image when the supplied URL is invalid.
    }
  }

  return {
    openGraph: {
      type,
      siteName: "KlikCompra",
      locale: "es_CL",
      url: new URL(path, siteUrl).href,
      title,
      description,
      images: [socialImage],
      ...(type === "article" && publishedAt ? { publishedTime: publishedAt } : {}),
      ...(type === "article" && updatedAt ? { modifiedTime: updatedAt } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [socialImage.url] },
  };
}

export function breadcrumbSchema(items, path) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ label: "Inicio", href: "/" }, ...items].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: new URL(item.href || path, siteUrl).href,
    })),
  };
}
