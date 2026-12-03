// Catálogo de demostración: sustituir por productos y datos verificados antes de publicar.
export const categories = [
  { slug: "negocios", name: "Negocios", description: "Ideas y recursos digitales para explorar el emprendimiento y nuevos proyectos." },
  { slug: "bienestar", name: "Bienestar", description: "Recursos de ejemplo para descubrir ideas relacionadas con el bienestar cotidiano." },
  { slug: "creatividad", name: "Creatividad", description: "Propuestas para explorar ideas, comunicación y proyectos creativos." },
  { slug: "desarrollo-personal", name: "Desarrollo personal", description: "Ideas y recursos para acompañar tus objetivos personales." },
];

export const products = [
  {
    slug: "de-idea-a-negocio-digital",
    title: "De idea a negocio digital",
    description: "Una guía para darle forma a ese proyecto que tienes en mente.",
    category: "negocios",
    format: "Curso online",
    image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Espacio de trabajo luminoso",
  },
  {
    slug: "haz-espacio-para-ti",
    title: "Haz espacio para ti",
    description: "Pequeñas prácticas para crear una rutina con más bienestar.",
    category: "bienestar",
    format: "Programa digital",
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Persona practicando meditación al aire libre",
  },
  {
    slug: "crea-contenido-con-intencion",
    title: "Crea contenido con intención",
    description: "Ideas y herramientas para comunicar lo que te apasiona.",
    category: "creatividad",
    format: "Curso online",
    image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Personas trabajando en un proyecto creativo",
  },
  {
    slug: "un-paso-mas-cerca-de-tus-metas",
    title: "Un paso más cerca de tus metas",
    description: "Recursos prácticos para avanzar a tu propio ritmo.",
    category: "desarrollo-personal",
    format: "Guía digital",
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
