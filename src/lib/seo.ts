/**
 * Datos para buscadores (Google): dirección del sitio, rubros con página propia y preguntas frecuentes.
 */

export const SITIO = "https://laburoapp.com.ar";

export type Rubro = {
  slug: string;
  /** "electricistas" */
  plural: string;
  /** "un electricista" */
  uno: string;
  /** Lo que hace el rubro, para el texto de la página. */
  trabajos: string;
  /** Ítems de ejemplo para el presupuesto de muestra. */
  items: string[];
  /** Ejemplo de título del presupuesto. */
  ejemplo: string;
};

export const RUBROS: Rubro[] = [
  {
    slug: "electricistas",
    plural: "electricistas",
    uno: "un electricista",
    trabajos: "instalaciones, tableros, cableado y reparaciones",
    ejemplo: "Cambio de tablero y cableado del living",
    items: ["Tablero con térmica y disyuntor", "Cableado nuevo (metro)", "Tomas y llaves", "Mano de obra"],
  },
  {
    slug: "plomeros",
    plural: "plomeros",
    uno: "un plomero",
    trabajos: "arreglos de pérdidas, destapaciones, cambios de cañerías y artefactos",
    ejemplo: "Arreglo de pérdida en el baño",
    items: ["Cambio de flexibles", "Cañería termofusión (metro)", "Grifería de lavatorio", "Mano de obra"],
  },
  {
    slug: "gasistas",
    plural: "gasistas",
    uno: "un gasista",
    trabajos: "instalaciones de gas, conexiones de artefactos y pruebas de hermeticidad",
    ejemplo: "Conexión de cocina y calefón",
    items: ["Conexión de cocina", "Instalación de calefón", "Prueba de hermeticidad", "Materiales"],
  },
  {
    slug: "pintores",
    plural: "pintores",
    uno: "un pintor",
    trabajos: "pintura de interiores, exteriores, rejas y aberturas",
    ejemplo: "Pintura de departamento de 2 ambientes",
    items: ["Preparación y enduido de paredes", "Pintura látex interior (m²)", "Pintura de aberturas", "Materiales"],
  },
  {
    slug: "albaniles",
    plural: "albañiles y constructores",
    uno: "un albañil",
    trabajos: "obras, reformas, revoques, contrapisos y colocación de cerámicos",
    ejemplo: "Reforma de baño completa",
    items: ["Demolición y retiro de escombros", "Colocación de cerámicos (m²)", "Revoque y terminaciones", "Mano de obra"],
  },
  {
    slug: "aire-acondicionado",
    plural: "técnicos de aire acondicionado",
    uno: "un técnico de aire acondicionado",
    trabajos: "instalación, mantenimiento y carga de gas de equipos split",
    ejemplo: "Instalación de split 3000 frigorías",
    items: ["Instalación de equipo split", "Caño de cobre extra (metro)", "Ménsulas", "Carga de gas"],
  },
  {
    slug: "carpinteros",
    plural: "carpinteros",
    uno: "un carpintero",
    trabajos: "muebles a medida, placares, cocinas y reparaciones",
    ejemplo: "Placard a medida para dormitorio",
    items: ["Placard en melamina (metro lineal)", "Herrajes y correderas", "Colocación", "Flete"],
  },
  {
    slug: "fotografos",
    plural: "fotógrafos",
    uno: "un fotógrafo",
    trabajos: "coberturas de eventos, sesiones, retratos y fotos de producto",
    ejemplo: "Cobertura de cumpleaños de 15",
    items: ["Cobertura de evento (4 horas)", "Edición de fotos", "Álbum impreso", "Viáticos"],
  },
  {
    slug: "disenadores",
    plural: "diseñadores y freelancers",
    uno: "un diseñador",
    trabajos: "logos, identidades de marca, páginas web y contenido para redes",
    ejemplo: "Identidad de marca para cafetería",
    items: ["Diseño de logo", "Paleta y tipografías", "Plantillas para redes", "Manual de marca"],
  },
  {
    slug: "fletes",
    plural: "fletes y mudanzas",
    uno: "un fletero",
    trabajos: "mudanzas, fletes y traslados de muebles",
    ejemplo: "Mudanza de 2 ambientes",
    items: ["Flete con camioneta", "Ayudantes (por persona)", "Embalaje", "Subida por escalera"],
  },
];

export const PREGUNTAS: { p: string; r: string }[] = [
  {
    p: "¿Laburo es gratis?",
    r: "Sí. Laburo es gratis: no hay prueba que se vence, no pide tarjeta y no tiene letra chica.",
  },
  {
    p: "¿Tengo que bajar una aplicación?",
    r: "No. Laburo funciona desde el navegador del celular o la computadora. Si querés, la podés agregar a la pantalla de inicio y se usa como una app.",
  },
  {
    p: "¿Cómo le llega el presupuesto a mi cliente?",
    r: "Lo mandás por WhatsApp con un toque. Tu cliente abre un link, ve el presupuesto prolijo con tus datos y lo acepta desde su celular, sin bajar nada ni crear una cuenta.",
  },
  {
    p: "¿Sirve para mi rubro?",
    r: "Si le pasás presupuestos a tus clientes, sí: oficios, profesionales independientes, freelancers y pequeños negocios de cualquier rubro.",
  },
  {
    p: "¿Puedo cobrar señas y pagos en partes?",
    r: "Sí. Anotás cada pago (efectivo, transferencia o Mercado Pago) y Laburo te dice cuánto te falta cobrar. Tu cliente ve tu alias para pagarte y te avisa cuando pagó.",
  },
  {
    p: "¿Sirve si soy monotributista?",
    r: "Sí. Cargás tu CUIT y tu condición frente a ARCA y salen en tus presupuestos. Laburo no emite facturas electrónicas: te ayuda a presupuestar, organizarte y cobrar.",
  },
];

/** Datos estructurados (schema.org) listos para meter en un <script type="application/ld+json">. */
export function jsonLd(datos: object) {
  return { __html: JSON.stringify(datos).replace(/</g, "\\u003c") };
}

export const APP_LD = {
  "@type": "SoftwareApplication",
  name: "Laburo",
  url: SITIO,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web, Android, iOS",
  inLanguage: "es-AR",
  description:
    "App gratis para hacer presupuestos y mandarlos por WhatsApp, organizar la agenda de trabajos y saber quién te debe. Para independientes y pequeños negocios de Argentina.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "ARS" },
};

export function faqLd(preguntas: { p: string; r: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: preguntas.map((q) => ({
      "@type": "Question",
      name: q.p,
      acceptedAnswer: { "@type": "Answer", text: q.r },
    })),
  };
}

/** La imagen para compartir (src/app/opengraph-image.png), para las páginas que arman su propio openGraph. */
export const OG_IMAGEN = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "Laburo: app gratis para hacer presupuestos, agenda y cobros",
};
