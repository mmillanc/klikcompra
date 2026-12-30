import { findImageReferences, isImageLibraryPath } from "./image-usage.js";

export async function imageVersion(supabase, path) {
  if (!isImageLibraryPath(path)) throw new Error("Ruta de imagen inválida.");
  const { data, error } = await supabase.storage.from("catalog-images").info(path);
  const modifiedAt = data?.lastModified || data?.updatedAt;
  if (error || typeof data?.id !== "string" || !data.id || typeof modifiedAt !== "string" || !modifiedAt) {
    throw new Error("No se pudo verificar la imagen.");
  }
  return { id: data.id, modifiedAt, version: typeof data.version === "string" ? data.version : "" };
}

export async function deleteUnusedImage(supabase, path, expected, confirmed) {
  if (!isImageLibraryPath(path) || confirmed !== "on" || !expected
    || typeof expected.id !== "string" || !expected.id
    || typeof expected.modifiedAt !== "string" || !expected.modifiedAt
    || typeof expected.version !== "string") return "invalid";

  let references;
  try {
    references = await findImageReferences(supabase, path, { allowMissingOptional: false });
  } catch {
    return "review_failed";
  }
  if (references.total > 0) return "in_use";

  let current;
  try {
    current = await imageVersion(supabase, path);
  } catch {
    return "changed";
  }
  if (current.id !== expected.id || current.modifiedAt !== expected.modifiedAt || current.version !== expected.version) return "changed";

  try {
    const { data, error } = await supabase.storage.from("catalog-images").remove([path]);
    if (error || !Array.isArray(data) || !data.some((item) => item.name === path && item.id === expected.id)) return "unconfirmed";
  } catch {
    return "unconfirmed";
  }
  return "deleted";
}
