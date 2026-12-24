export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export function isCatalogImageUrl(value, baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL) {
  if (typeof value !== "string" || !baseUrl) return false;
  try {
    const base = new URL(baseUrl);
    const url = new URL(value);
    return url.origin === base.origin && !url.username && !url.password && !url.search && !url.hash
      && /^\/storage\/v1\/object\/public\/catalog-images\/(?:products|content|categories|guides)\/[a-z0-9-]+\.(?:jpg|png|webp)$/.test(url.pathname);
  } catch {
    return false;
  }
}

export function imageExtension(type, bytes) {
  const isJpeg = type === "image/jpeg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = type === "image/png" && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, i) => bytes[i] === byte);
  const isWebp = type === "image/webp" && [0x52, 0x49, 0x46, 0x46].every((byte, i) => bytes[i] === byte)
    && [0x57, 0x45, 0x42, 0x50].every((byte, i) => bytes[i + 8] === byte);
  return isJpeg ? "jpg" : isPng ? "png" : isWebp ? "webp" : null;
}
