import { normalizeSearch } from "./catalog.js";

export const guides = [
  {
    slug: "como-elegir-un-curso-online",
    title: "Cómo elegir un curso online: qué revisar antes de comprar",
    description: "Una guía práctica para comparar contenidos, acceso, precio y condiciones antes de elegir un curso digital.",
    categorySlugs: ["negocios", "bienestar", "creatividad", "desarrollo-personal"],
    sections: [
      {
        title: "Empieza por lo que necesitas aprender",
        paragraphs: [
          "Define qué quieres poder hacer al terminar y cuánto tiempo puedes dedicar. Una meta concreta te ayudará a distinguir un curso introductorio de uno avanzado y a descartar contenidos que no se ajusten a tu situación.",
          "Revisa los requisitos previos y el temario. Si la oferta no explica qué cubre o para quién está pensada, pide más información antes de pagar.",
        ],
      },
      {
        title: "Compara el contenido y la forma de aprender",
        paragraphs: [
          "Comprueba qué materiales están incluidos y cómo se presentan: videos, lecturas, ejercicios u otros recursos. Busca una muestra o un programa detallado para evaluar si la profundidad y el formato se ajustan a tu objetivo.",
          "Un certificado, si existe, no indica por sí solo que el curso tenga reconocimiento profesional. Si lo necesitas para un trámite o trabajo, verifica directamente qué entidad lo emite y si es aceptado para ese fin.",
        ],
      },
      {
        title: "Revisa quién ofrece el producto",
        paragraphs: [
          "Identifica al productor o instructor y busca información que te permita entender su experiencia en la materia. Consulta también cómo contactar al responsable y qué soporte ofrece para dudas sobre el contenido o el acceso.",
          "Las opiniones pueden aportar contexto, pero conviene mirar varias fuentes y distinguir los comentarios sobre el contenido de los que hablan únicamente del proceso de compra.",
        ],
      },
      {
        title: "Comprueba el acceso y las condiciones",
        paragraphs: [
          "Antes de comprar, revisa dónde se accede al material, durante cuánto tiempo, si hay fechas de inicio y qué dispositivos o herramientas necesitas. Comprueba si el soporte está incluido y por qué canal se solicita.",
          "Lee las condiciones de cancelación y devolución indicadas por el productor y la plataforma, además de los derechos que puedan corresponderte según la normativa aplicable. Si algo no está claro, consulta antes de pagar.",
        ],
      },
      {
        title: "Mira el precio completo",
        paragraphs: [
          "Confirma el importe y la moneda en la página de pago. Revisa si se trata de un pago único o una suscripción, si existen cuotas y si hay costos adicionales por materiales, herramientas o renovación.",
          "Compara lo incluido con tus objetivos y presupuesto, no solo con el descuento anunciado. Los precios y condiciones pueden cambiar; verifica los datos vigentes en la plataforma de venta.",
        ],
      },
      {
        title: "Lista rápida antes de decidir",
        items: [
          "El temario y el nivel responden a mi objetivo.",
          "Entiendo quién ofrece el curso y dónde pedir ayuda.",
          "Conozco la modalidad y duración del acceso.",
          "Revisé el precio final, la forma de pago y los posibles costos adicionales.",
          "Leí las condiciones de cancelación o devolución en la plataforma.",
        ],
      },
    ],
  },
];

export function findGuide(slug) {
  return guides.find((guide) => guide.slug === slug);
}

export function guidesForCategory(categorySlug) {
  return guides.filter((guide) => guide.categorySlugs.includes(categorySlug));
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value ? undefined : value;
}

export function guideDates(guide) {
  const publishedAt = validDate(guide.publishedAt);
  const updatedAt = validDate(guide.updatedAt);
  return { publishedAt, updatedAt: publishedAt && updatedAt && updatedAt < publishedAt ? undefined : updatedAt };
}

export function matchesGuide(guide, query) {
  const text = normalizeSearch([guide.title, guide.description, ...(guide.sections || []).map((section) => section.title)].join(" "));
  return normalizeSearch(query).split(/\s+/).filter(Boolean).every((term) => text.includes(term));
}
