/**
 * Datos para buscadores (Google): dirección del sitio, rubros con página propia y preguntas frecuentes.
 */

export const SITIO = "https://laburoapp.com.ar";

/** Redes de Laburo: aparecen en el pie de las páginas públicas y en los datos para Google. */
export const REDES = [
  { nombre: "Instagram", url: "https://www.instagram.com/laburoapp.ar/" },
  { nombre: "TikTok", url: "https://www.tiktok.com/@laburoapp8" },
  { nombre: "YouTube", url: "https://www.youtube.com/@LaburoApp" },
  { nombre: "Facebook", url: "https://www.facebook.com/people/Laburo-App/61596439485617/" },
] as const;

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
  /** Consejos propios del rubro para armar el presupuesto (página de modelo de presupuesto). */
  consejos: string[];
};

export const RUBROS: Rubro[] = [
  {
    slug: "electricistas",
    plural: "electricistas",
    uno: "un electricista",
    trabajos: "instalaciones, tableros, cableado y reparaciones",
    ejemplo: "Cambio de tablero y cableado del living",
    items: ["Tablero con térmica y disyuntor","Cableado nuevo (metro)","Tomas y llaves","Mano de obra"],
    consejos: ["Detallá la sección del cable y la marca de térmicas y disyuntor: así el cliente compara precios de verdad.","Aclarás si el precio incluye la visita de diagnóstico o si se cobra aparte.","Si la instalación necesita certificado o ampliación de potencia, ponelo como ítem separado."],
  },
  {
    slug: "plomeros",
    plural: "plomeros",
    uno: "un plomero",
    trabajos: "arreglos de pérdidas, destapaciones, cambios de cañerías y artefactos",
    ejemplo: "Arreglo de pérdida en el baño",
    items: ["Cambio de flexibles","Cañería termofusión (metro)","Grifería de lavatorio","Mano de obra"],
    consejos: ["Si hay que romper pared o piso, aclarás si el arreglo de revoque y cerámicos está incluido.","Separá materiales de mano de obra: muchos clientes prefieren comprar la grifería ellos.","Poné una validez corta (5 a 7 días): los precios de caños y conexiones cambian seguido."],
  },
  {
    slug: "gasistas",
    plural: "gasistas",
    uno: "un gasista",
    trabajos: "instalaciones de gas, conexiones de artefactos y pruebas de hermeticidad",
    ejemplo: "Conexión de cocina y calefón",
    items: ["Conexión de cocina","Instalación de calefón","Prueba de hermeticidad","Materiales"],
    consejos: ["Indicá tu número de matrícula: da confianza y muchas distribuidoras lo piden.","Aclarás si incluye los trámites y planos ante la distribuidora o si van aparte.","Detallá ventilaciones y rejillas reglamentarias si hacen falta: es lo que más se olvida."],
  },
  {
    slug: "pintores",
    plural: "pintores",
    uno: "un pintor",
    trabajos: "pintura de interiores, exteriores, rejas y aberturas",
    ejemplo: "Pintura de departamento de 2 ambientes",
    items: ["Preparación y enduido de paredes","Pintura látex interior (m²)","Pintura de aberturas","Materiales"],
    consejos: ["Cotizá por metro cuadrado y poné los m² de cada ambiente: evita discusiones al final.","Aclarás cuántas manos de pintura incluye y qué marca o calidad de pintura usás.","Indicá si mover muebles, proteger pisos y limpiar al terminar está incluido."],
  },
  {
    slug: "albaniles",
    plural: "albañiles y constructores",
    uno: "un albañil",
    trabajos: "obras, reformas, revoques, contrapisos y colocación de cerámicos",
    ejemplo: "Reforma de baño completa",
    items: ["Demolición y retiro de escombros","Colocación de cerámicos (m²)","Revoque y terminaciones","Mano de obra"],
    consejos: ["Separá las etapas (demolición, obra gruesa, terminaciones) para poder cobrar por avance.","Aclarás quién paga el volquete y el retiro de escombros.","Poné el plazo estimado de obra y qué pasa si aparecen imprevistos (cañerías viejas, humedad)."],
  },
  {
    slug: "aire-acondicionado",
    plural: "técnicos de aire acondicionado",
    uno: "un técnico de aire acondicionado",
    trabajos: "instalación, mantenimiento y carga de gas de equipos split",
    ejemplo: "Instalación de split 3000 frigorías",
    items: ["Instalación de equipo split","Caño de cobre extra (metro)","Ménsulas","Carga de gas"],
    consejos: ["Aclarás cuántos metros de caño incluye la instalación estándar y cuánto sale el metro extra.","Indicá si hace falta trabajo en altura o silleta: cambia mucho el precio.","Poné si el equipo lo pone el cliente o lo conseguís vos, y la garantía de la instalación."],
  },
  {
    slug: "carpinteros",
    plural: "carpinteros",
    uno: "un carpintero",
    trabajos: "muebles a medida, placares, cocinas y reparaciones",
    ejemplo: "Placard a medida para dormitorio",
    items: ["Placard en melamina (metro lineal)","Herrajes y correderas","Colocación","Flete"],
    consejos: ["Poné medidas, material, color y espesor de la placa: así no hay sorpresas en la entrega.","Pedí seña para comprar materiales y aclaralo en el presupuesto.","Indicá el plazo de fabricación y si la colocación y el flete están incluidos."],
  },
  {
    slug: "fotografos",
    plural: "fotógrafos",
    uno: "un fotógrafo",
    trabajos: "coberturas de eventos, sesiones, retratos y fotos de producto",
    ejemplo: "Cobertura de cumpleaños de 15",
    items: ["Cobertura de evento (4 horas)","Edición de fotos","Álbum impreso","Viáticos"],
    consejos: ["Indicá cuántas horas cubrís y cuánto sale la hora extra.","Aclarás cuántas fotos editadas entregás, en qué formato y en cuántos días.","Poné la seña para reservar la fecha y qué pasa si el evento se suspende."],
  },
  {
    slug: "disenadores",
    plural: "diseñadores y freelancers",
    uno: "un diseñador",
    trabajos: "logos, identidades de marca, páginas web y contenido para redes",
    ejemplo: "Identidad de marca para cafetería",
    items: ["Diseño de logo","Paleta y tipografías","Plantillas para redes","Manual de marca"],
    consejos: ["Aclarás cuántas propuestas y cuántas rondas de cambios incluye el precio.","Indicá qué archivos entregás (editables, PNG, vectoriales) y cuándo.","Dividí el pago: una parte para arrancar y el resto contra entrega."],
  },
  {
    slug: "fletes",
    plural: "fletes y mudanzas",
    uno: "un fletero",
    trabajos: "mudanzas, fletes y traslados de muebles",
    ejemplo: "Mudanza de 2 ambientes",
    items: ["Flete con camioneta","Ayudantes (por persona)","Embalaje","Subida por escalera"],
    consejos: ["Poné origen, destino y piso de cada lugar (con o sin ascensor).","Aclarás si el precio es por viaje o por hora, y cuánto sale la hora extra de espera.","Indicá si incluye desarmar y armar muebles, y el embalaje."],
  },
  {
    slug: "cerrajeros",
    plural: "cerrajeros",
    uno: "un cerrajero",
    trabajos: "aperturas de puertas, cambio de cerraduras, copias de llaves y cerraduras de seguridad",
    ejemplo: "Cambio de cerradura de puerta de entrada",
    items: ["Cerradura de seguridad","Cambio de combinación","Copias de llaves","Mano de obra"],
    consejos: ["Aclarás si es un servicio de urgencia o nocturno, que suele tener recargo.","Detallá marca y modelo de cerradura o cilindro para que el cliente sepa qué compra.","Indicá cuántas copias de llaves incluye el trabajo."],
  },
  {
    slug: "herreros",
    plural: "herreros",
    uno: "un herrero",
    trabajos: "rejas, portones, escaleras, estructuras y soldaduras",
    ejemplo: "Reja para ventana del frente",
    items: ["Reja de hierro (m²)","Pintura antióxido y esmalte","Colocación","Flete"],
    consejos: ["Poné medidas y tipo de perfil o caño: cambia mucho el precio del hierro.","Aclarás si la pintura y la colocación están incluidas.","Validez corta: el precio del hierro se mueve seguido."],
  },
  {
    slug: "jardineros",
    plural: "jardineros y parquistas",
    uno: "un jardinero",
    trabajos: "corte de pasto, poda, mantenimiento y diseño de jardines",
    ejemplo: "Mantenimiento mensual de jardín",
    items: ["Corte de pasto (m²)","Poda de cerco","Retiro de residuos verdes","Abono y riego"],
    consejos: ["Si es un servicio fijo, aclarás cuántas visitas por mes incluye.","Indicá si el retiro de ramas y pasto cortado está incluido.","Separá plantas e insumos de la mano de obra."],
  },
  {
    slug: "mecanicos",
    plural: "mecánicos",
    uno: "un mecánico",
    trabajos: "service, frenos, embrague, tren delantero y reparaciones de autos",
    ejemplo: "Service completo y cambio de pastillas",
    items: ["Cambio de aceite y filtros","Pastillas de freno","Revisión general","Mano de obra"],
    consejos: ["Poné marca, modelo y patente del auto para no confundir trabajos.","Separá repuestos de mano de obra y aclarás si son originales o alternativos.","Indicá que cualquier arreglo extra que aparezca se consulta antes de hacerlo."],
  },
  {
    slug: "tecnicos-de-pc",
    plural: "técnicos de PC y celulares",
    uno: "un técnico de PC",
    trabajos: "reparación de computadoras, notebooks y celulares, formateos y armado de equipos",
    ejemplo: "Formateo y cambio a disco sólido",
    items: ["Disco sólido 480 GB","Instalación de sistema y programas","Copia de seguridad de archivos","Mano de obra"],
    consejos: ["Aclarás si la copia de seguridad de los archivos está incluida.","Detallá los repuestos con marca y capacidad.","Poné cuántos días de garantía das sobre el arreglo."],
  },
  {
    slug: "durlock",
    plural: "instaladores de durlock",
    uno: "un instalador de durlock",
    trabajos: "tabiques, cielorrasos, muebles y revestimientos en placa de yeso",
    ejemplo: "Tabique divisorio con puerta",
    items: ["Tabique de durlock (m²)","Cielorraso (m²)","Masillado y encintado","Mano de obra"],
    consejos: ["Cotizá por metro cuadrado y aclarás si incluye aislación acústica o lana de vidrio.","Indicá si la pintura final está incluida o la hace otro.","Aclarás si los materiales los comprás vos o el cliente."],
  },
  {
    slug: "techistas",
    plural: "techistas e impermeabilizadores",
    uno: "un techista",
    trabajos: "impermeabilización de techos y terrazas, membranas y reparación de goteras",
    ejemplo: "Impermeabilización de terraza",
    items: ["Limpieza y preparación de superficie","Membrana líquida o asfáltica (m²)","Babetas y zócalos","Mano de obra"],
    consejos: ["Indicá los m² y el tipo de membrana o producto, con marca.","Poné los años de garantía que das contra filtraciones.","Aclarás que el trabajo depende del clima y cómo se reprograma si llueve."],
  },
  {
    slug: "limpieza",
    plural: "servicios de limpieza",
    uno: "una empresa de limpieza",
    trabajos: "limpieza de casas, oficinas, final de obra y tapizados",
    ejemplo: "Limpieza de final de obra",
    items: ["Limpieza general (m²)","Limpieza de vidrios","Productos e insumos","Personal (por persona)"],
    consejos: ["Aclarás cuántas personas van y cuántas horas.","Indicá si los productos de limpieza los llevás vos.","Si es un servicio fijo, poné la frecuencia y el precio por mes."],
  },
];

/** Modelo de presupuesto en texto, para copiar y completar (o pegar en WhatsApp). */
export function textoModelo(r: Pick<Rubro, "ejemplo" | "items">) {
  return [
    "PRESUPUESTO Nº ___",
    "Fecha: __/__/____ · Válido por ___ días",
    "",
    "De: ____________ · Tel. ____________ · CUIT ____________",
    "Para: ____________ · Dirección: ____________",
    "",
    `Trabajo: ${r.ejemplo}`,
    "",
    ...r.items.map((it) => `1 × ${it} → $ ______`),
    "",
    "TOTAL: $ ______",
    "",
    "Seña: ___% para reservar la fecha. Forma de pago: efectivo / transferencia al alias ____________.",
    "Garantía: ____________",
  ].join("\n");
}

/** Modelo general (para la página de modelos y el rubro "otro"). */
export const MODELO_GENERAL = {
  ejemplo: "Descripción del trabajo",
  items: ["Materiales", "Mano de obra", "Traslado o visita", "Extras"],
};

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
