import { dinero } from "./formato";

/**
 * Precios de referencia por rubro para las guías "cuánto cobrar".
 * Solo valores publicados por cámaras, asociaciones, consejos, universidades o convenios, leídos en su fuente.
 * Hay que revisarlos cada mes: al cambiar un monto, cambiar también su "fecha".
 */

export type Referencia = {
  precios: { que: string; monto: number; unidad: string }[];
  /** Qué son estos valores y qué no incluyen. */
  aclaracion: string;
  fuente: { nombre: string; url: string; fecha: string };
  /** Cuánto se gana por mes, cuando hay un convenio que lo fija. */
  porMes?: { texto: string; fuente: { nombre: string; url: string; fecha: string } };
};

/** Fecha en que se revisaron todas las fuentes. */
export const REVISADO = "25 de diciembre de 2026";

const UTN = {
  nombre: "Universidad Tecnológica Nacional (Facultad Regional Venado Tuerto)",
  url: "https://frvt.utn.edu.ar/42185/ceccdu-no-193/",
  fecha: "octubre de 2026",
};
const ACLARACION_UTN =
  "Es solo la mano de obra, a costo: no suma tus gastos generales ni tu ganancia, así que tomalo como piso. Son promedios de la ciudad de Venado Tuerto, Santa Fe.";

const UOCRA = {
  nombre: "acuerdo salarial de UOCRA, publicado por CAEDE",
  url: "https://caede.com.ar/convenio-uocra/escala-salarial-uocra-diciembre-2026/",
  fecha: "diciembre de 2026",
};

export const REFERENCIAS: Record<string, Referencia> = {
  electricistas: {
    precios: [
      { que: "Visita con diagnóstico y presupuesto", monto: 58705, unidad: "" },
      { que: "Hora de trabajo", monto: 58705, unidad: "" },
      { que: "Boca completa (cañería, cableado y conexión)", monto: 117206, unidad: "por boca" },
      { que: "Urgencia de noche, domingo o feriado (mínimo)", monto: 140741, unidad: "" },
      { que: "Tablero principal monofásico con puesta a tierra", monto: 346233, unidad: "" },
    ],
    aclaracion: "Es solo la mano de obra, para CABA y Gran Buenos Aires. Son costos sugeridos, según una encuesta a instaladores.",
    fuente: { nombre: "AAIERIC (asociación de instaladores electricistas)", url: "https://aaieric.org.ar/costos-mano-de-obra", fecha: "noviembre de 2026" },
  },
  plomeros: {
    precios: [{ que: "Instalación sanitaria completa de una casa: baño, cocina y lavadero", monto: 3253626, unidad: "" }],
    aclaracion: ACLARACION_UTN,
    fuente: UTN,
  },
  gasistas: {
    precios: [{ que: "Instalación de gas completa de una casa: cocina, termotanque y 3 calefactores", monto: 1897392, unidad: "" }],
    aclaracion: `${ACLARACION_UTN} No incluye planos ni trámites.`,
    fuente: UTN,
  },
  pintores: {
    precios: [
      { que: "Látex en paredes", monto: 6832, unidad: "por m²" },
      { que: "Esmalte sintético en aberturas", monto: 26706, unidad: "por m²" },
      { que: "Esmalte sintético en aberturas de metal", monto: 14266, unidad: "por m²" },
      { que: "Pintura fibrada en losa", monto: 9940, unidad: "por m²" },
      { que: "Silicona en ladrillo visto", monto: 9406, unidad: "por m²" },
    ],
    aclaracion: ACLARACION_UTN,
    fuente: UTN,
  },
  albaniles: {
    precios: [
      { que: "Pared de ladrillo hueco de 12", monto: 26422, unidad: "por m²" },
      { que: "Contrapiso de cascote de 10 cm sobre terreno", monto: 16842, unidad: "por m²" },
      { que: "Carpeta de 2 cm", monto: 14524, unidad: "por m²" },
      { que: "Revoque grueso y fino", monto: 30082, unidad: "por m²" },
      { que: "Colocación de piso cerámico de 30 × 30", monto: 23514, unidad: "por m²" },
      { que: "Colocación de cerámico en pared", monto: 46217, unidad: "por m²" },
    ],
    aclaracion: ACLARACION_UTN,
    fuente: UTN,
    porMes: {
      texto:
        "En relación de dependencia, el básico de la construcción es de $ 6.831 la hora para un oficial y $ 5.810 para un ayudante. En un mes de 176 horas son unos $ 1.202.000 y $ 1.023.000, antes de descuentos y sin adicionales (en la Patagonia es más). Si trabajás por tu cuenta, tu hora tiene que ser más cara: pagás vos el monotributo, las herramientas, el aguinaldo y los días sin trabajo.",
      fuente: UOCRA,
    },
  },
  "aire-acondicionado": {
    precios: [
      { que: "Instalación de split de hasta 3.499 frigorías", monto: 160000, unidad: "" },
      { que: "Instalación de 3.500 a 5.499 frigorías", monto: 200000, unidad: "" },
      { que: "Instalación de 5.500 a 6.299 frigorías", monto: 250000, unidad: "" },
      { que: "Instalación de 6.300 a 7.999 frigorías", monto: 270000, unidad: "" },
    ],
    aclaracion: "Es solo la mano de obra de una instalación estándar. Se cobra aparte si hay más de 3 metros entre los equipos, si es en altura o si hay que poner la ménsula.",
    fuente: { nombre: "Cámara Argentina de Refrigeración", url: "https://www.camaraargentinaderefrigeracion.com/precios-sugeridos-2019-2020", fecha: "lista 2026" },
  },
  fotografos: {
    precios: [
      { que: "Mínimo profesional: 2 horas de cobertura con edición", monto: 170000, unidad: "" },
      { que: "Mínimo para principiantes", monto: 136000, unidad: "" },
    ],
    aclaracion: "Es un punto de partida para trabajos particulares. Las horas extra, los viáticos, el estudio y las fotos impresas van aparte. No sirve para fotos comerciales, de producto ni de moda.",
    fuente: { nombre: "Tarifario Fotográfico Argentina", url: "https://www.tarifariofotograficoargentina.com.ar/tarifas", fecha: "consultado en diciembre de 2026" },
  },
  disenadores: {
    precios: [
      { que: "Emprendedores y negocios de menos de 10 personas", monto: 26000, unidad: "la hora" },
      { que: "Empresas de 10 a 100 personas", monto: 32500, unidad: "la hora" },
      { que: "Empresas de más de 100 personas", monto: 45500, unidad: "la hora" },
    ],
    aclaracion: "Son valores para diseñadores con 6 a 11 años de experiencia. Si recién empezás, la asociación sugiere restar entre 20 % y 30 %; con más de 12 años, sumar entre 20 % y 40 %.",
    fuente: { nombre: "ARDG (asociación de diseño gráfico de Rosario)", url: "https://ardg.ar/tarifario/", fecha: "noviembre de 2026" },
  },
  mecanicos: {
    precios: [
      { que: "Mecánica y electricidad", monto: 84000, unidad: "la hora, más IVA" },
      { que: "Día de chapa (4 horas de taller)", monto: 336000, unidad: "más IVA" },
      { que: "Paño de pintura (6 horas, con insumos)", monto: 504000, unidad: "más IVA" },
    ],
    aclaracion: "Es el valor sugerido para un taller con local. Si trabajás a domicilio, tus gastos son otros: usalo como techo.",
    fuente: { nombre: "FAATRA (federación de talleres)", url: "https://www.faatra.org.ar/servicios/costo-hora/", fecha: "octubre a diciembre de 2026" },
  },
  "tecnicos-de-pc": {
    precios: [{ que: "Técnico en hardware y software", monto: 36687, unidad: "la hora" }],
    aclaracion: "Es el valor de referencia para La Pampa. Los repuestos y el viaje van aparte.",
    fuente: { nombre: "Consejo Profesional de Ingenieros y Técnicos de La Pampa", url: "https://www.cpitlp.org.ar/actualizacinaportesdiciembre2026", fecha: "diciembre de 2026" },
  },
  durlock: {
    precios: [
      { que: "Tabique simple con lana de vidrio", monto: 17750, unidad: "por m²" },
      { que: "Tabique de doble placa con lana de vidrio", monto: 23667, unidad: "por m²" },
      { que: "Cielorraso de junta tomada", monto: 11833, unidad: "por m²" },
      { que: "Cielorraso desmontable", monto: 8914, unidad: "por m²" },
    ],
    aclaracion: ACLARACION_UTN,
    fuente: UTN,
  },
  techistas: {
    precios: [
      { que: "Techo de chapa con madera a la vista", monto: 43356, unidad: "por m²" },
      { que: "Techo de teja colonial sobre madera", monto: 70029, unidad: "por m²" },
      { que: "Techo de teja francesa con aislación", monto: 83013, unidad: "por m²" },
      { que: "Aislación completa sobre losa plana", monto: 97874, unidad: "por m²" },
    ],
    aclaracion: ACLARACION_UTN,
    fuente: UTN,
  },
  limpieza: {
    precios: [
      { que: "Mínimo de una empleada de casa particular, con retiro", monto: 4237.25, unidad: "la hora" },
      { que: "Mínimo de una empleada de casa particular, sin retiro", monto: 4518.27, unidad: "la hora" },
    ],
    aclaracion: "Es lo mínimo que se le paga por ley a una empleada en relación de dependencia, en tareas generales. Si trabajás por tu cuenta o tenés una empresa, cobrá bastante más: pagás vos el monotributo, los productos y los viajes.",
    fuente: { nombre: "escala oficial de casas particulares, publicada por MD Contadores", url: "https://mdcontadores.com.ar/escala-salarial-servicio-domestico-diciembre-2026/", fecha: "diciembre de 2026" },
  },
};

/** "$ 6.832 por m²" */
export function precioTexto(p: { monto: number; unidad: string }) {
  return `${dinero(p.monto)}${p.unidad ? ` ${p.unidad}` : ""}`;
}
