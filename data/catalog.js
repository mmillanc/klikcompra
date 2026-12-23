// Catálogo de demostración: sustituir por productos y datos verificados antes de publicar.
export const categories = [
  { slug: "negocios", name: "Negocios", image: "/categorias/negocios.jpg", description: "Ideas y recursos digitales para explorar el emprendimiento y nuevos proyectos.", topics: ["emprendimiento", "marketing", "ventas", "comercio electrónico"] },
  { slug: "bienestar", name: "Bienestar", image: "/categorias/bienestar.jpg", description: "Recursos de ejemplo para descubrir ideas relacionadas con el bienestar cotidiano.", topics: ["alimentación", "hábitos", "bienestar integral"] },
  { slug: "creatividad", name: "Creatividad", image: "/categorias/creatividad.jpg", description: "Propuestas para explorar ideas, comunicación y proyectos creativos.", topics: ["diseño", "fotografía", "creación de contenido"] },
  { slug: "desarrollo-personal", name: "Desarrollo personal", image: "/categorias/desarrollo-personal.jpg", description: "Ideas y recursos para acompañar tus objetivos personales.", topics: ["productividad", "aprendizaje", "habilidades personales"] },
];

export const products = [
  {
    slug: "de-idea-a-negocio-digital",
    status: "example",
    featured: true,
    title: "De idea a negocio digital",
    description: "Una guía para darle forma a ese proyecto que tienes en mente.",
    category: "negocios",
    format: "Curso online",
    topics: ["emprendimiento", "proyecto digital"],
    image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Espacio de trabajo luminoso",
  },
  {
    slug: "haz-espacio-para-ti",
    status: "example",
    featured: true,
    title: "Haz espacio para ti",
    description: "Pequeñas prácticas para crear una rutina con más bienestar.",
    category: "bienestar",
    format: "Programa digital",
    topics: ["hábitos", "rutina"],
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Persona practicando meditación al aire libre",
  },
  {
    slug: "crea-contenido-con-intencion",
    status: "example",
    featured: true,
    title: "Crea contenido con intención",
    description: "Ideas y herramientas para comunicar lo que te apasiona.",
    category: "creatividad",
    format: "Curso online",
    topics: ["creación de contenido", "comunicación"],
    image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Personas trabajando en un proyecto creativo",
  },
  {
    slug: "un-paso-mas-cerca-de-tus-metas",
    status: "example",
    featured: true,
    title: "Un paso más cerca de tus metas",
    description: "Recursos prácticos para avanzar a tu propio ritmo.",
    category: "desarrollo-personal",
    format: "Guía digital",
    topics: ["metas", "objetivos personales"],
    image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Persona escribiendo en un cuaderno",
  },
];

export function normalizeSearch(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es").trim();
}

export function findCategory(slug) {
  return categories.find((category) => category.slug === slug);
}

export function isPublishedProduct(product) {
  return product.status === "published";
}

export function featuredProducts(catalog = products) {
  return catalog.filter((product) => product.featured === true);
}

export function relatedProductsFor(product, catalog = products) {
  const candidates = catalog.filter((item) => item.slug !== product.slug && isPublishedProduct(item));
  const sameCategory = candidates.filter((item) => item.category === product.category);
  const otherCategories = candidates.filter((item) => item.category !== product.category);
  return [...sameCategory, ...otherCategories].slice(0, 3);
}

export function productDetailsFor(product) {
  const text = (value) => typeof value === "string" ? value.trim() : "";
  if (!isPublishedProduct(product)) return { highlights: [] };
  return {
    overview: text(product.overview),
    highlights: Array.isArray(product.highlights) ? product.highlights.map(text).filter(Boolean) : [],
    audience: text(product.audience),
    accessDetails: text(product.accessDetails),
    paymentDetails: text(product.paymentDetails),
    conditions: text(product.conditions),
    priceLabel: text(product.priceLabel),
    priceVerifiedOn: text(product.priceVerifiedOn),
    producer: text(product.producer),
  };
}

export function affiliateUrlFor(product) {
  if (!isPublishedProduct(product) || typeof product.affiliateUrl !== "string") return null;
  try {
    const url = new URL(product.affiliateUrl);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function matchesTerms(query, fields) {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const text = normalizeSearch(fields.filter(Boolean).join(" "));
  return terms.every((term) => text.includes(term));
}

export function matchesCategory(category, query) {
  return matchesTerms(query, [category.name, category.description, ...(category.topics || [])]);
}

export function matchesProduct(product, query) {
  return matchesTerms(query, [
    product.title,
    product.description,
    product.format,
    product.categoryName || findCategory(product.category)?.name,
    ...(product.topics || []),
  ]);
}
