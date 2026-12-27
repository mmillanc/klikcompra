import { isCatalogImageUrl } from "./catalog-images.js";

export const imageFolders = [
  { value: "products", label: "Productos" },
  { value: "categories", label: "Categorías" },
  { value: "guides", label: "Guías" },
  { value: "content", label: "Contenido editorial" },
];
export const IMAGE_PAGE_SIZE = 24;

export function catalogLibraryPage(rows, folder, getPublicUrl, baseUrl) {
  if (!imageFolders.some((item) => item.value === folder) || !Array.isArray(rows)) return { images: [], hasMore: false };
  const images = rows.slice(0, IMAGE_PAGE_SIZE).flatMap((row) => {
    if (!row || !row.id || typeof row.name !== "string" || !/^[a-z0-9-]+\.(?:jpg|png|webp)$/.test(row.name)) return [];
    const path = `${folder}/${row.name}`;
    const url = getPublicUrl(path);
    if (!isCatalogImageUrl(url, baseUrl)) return [];
    return [{ path, name: row.name, url, createdAt: typeof row.created_at === "string" ? row.created_at : null }];
  });
  return { images, hasMore: rows.length > IMAGE_PAGE_SIZE };
}
