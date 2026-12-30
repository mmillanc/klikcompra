const imagePathPattern = /^(?:products|categories|guides|content)\/[a-z0-9-]+\.(?:jpg|png|webp)$/;
const pageSize = 100;
const resultLimit = 100;

const sources = [
  { table: "products", order: "id", kind: "Producto", title: (row) => row.title, href: (row) => `/admin/productos/${row.id}`, state: (row) => row.status },
  { table: "categories", order: "id", kind: "Categoría", title: (row) => row.name, href: (row) => `/admin/categorias/${row.id}`, state: (row) => row.active ? "active" : "inactive" },
  { table: "category_drafts", order: "category_id", kind: "Borrador de categoría", title: (row) => row.content?.name || "Categoría", href: (row) => `/admin/categorias/${row.category_id}`, state: () => "draft", optional: true },
  { table: "guides", order: "id", kind: "Guía", title: (row) => row.title, href: (row) => `/admin/guias/${row.id}`, state: (row) => row.status },
  { table: "comparisons", order: "id", kind: "Comparativa", title: (row) => row.title, href: (row) => `/admin/comparativas/${row.id}`, state: (row) => row.status },
  { table: "product_editorial_reviews", order: "product_id", kind: "Notas editoriales", title: () => "Revisión privada de producto", href: (row) => `/admin/analisis/${row.product_id}`, state: () => "private" },
  { table: "site_settings", order: "id", kind: "Configuración", title: () => "Configuración del sitio", href: () => "/admin/configuracion", state: (row) => row.id },
];

export function isImageLibraryPath(value) {
  return typeof value === "string" && imagePathPattern.test(value);
}

export function mentionsImagePath(value, path) {
  if (!isImageLibraryPath(path)) return false;
  const pending = [value];
  const visited = new WeakSet();
  while (pending.length) {
    const item = pending.pop();
    if (typeof item === "string") {
      if (item.includes(path)) return true;
      if (item.includes("%") && item.replace(/%([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))).includes(path)) return true;
    } else if (item && typeof item === "object" && !visited.has(item)) {
      visited.add(item);
      pending.push(...Object.values(item));
    }
  }
  return false;
}

export async function findImageReferences(supabase, path, { allowMissingOptional = true } = {}) {
  if (!isImageLibraryPath(path)) throw new Error("Ruta de imagen inválida.");
  const groups = await Promise.all(sources.map(async (source) => {
    let offset = 0;
    let total = 0;
    const matches = [];
    for (;;) {
      const { data, count, error } = await supabase.from(source.table).select("*", { count: "exact" })
        .order(source.order).range(offset, offset + pageSize - 1);
      if (allowMissingOptional && source.optional && error && ["PGRST205", "42P01"].includes(error.code)) return { total: 0, matches: [] };
      if (error || !Array.isArray(data) || !Number.isInteger(count)) throw new Error("No se pudo completar la revisión.");
      for (const row of data) {
        if (!mentionsImagePath(row, path)) continue;
        total += 1;
        if (matches.length < resultLimit) {
          matches.push({ kind: source.kind, title: source.title(row), href: source.href(row), state: source.state(row) });
        }
      }
      offset += data.length;
      if (offset >= count) return { total, matches };
      if (data.length === 0) throw new Error("La revisión quedó incompleta.");
    }
  }));
  return { total: groups.reduce((sum, group) => sum + group.total, 0), matches: groups.flatMap((group) => group.matches).slice(0, resultLimit) };
}
