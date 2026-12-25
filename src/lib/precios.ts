/**
 * Guías "cuánto cobrar" por rubro: cómo se cobra cada oficio y qué sube o baja el precio.
 * Los montos publicados por cámaras y universidades están aparte, en referencias.ts, con su fuente y su fecha.
 */

export type GuiaPrecio = {
  /** Cómo se suele cobrar en el rubro: unidad y qué trabajos se cobran así. */
  cobro: { unidad: string; que: string }[];
  /** Lo que hace que el mismo trabajo valga más o menos. */
  factores: string[];
  /** El error de precio más común en el rubro. */
  error: string;
};

export const GUIAS_PRECIO: Record<string, GuiaPrecio> = {
  electricistas: {
    cobro: [
      { unidad: "Por boca o punto", que: "tomas, llaves y bocas de luz nuevas" },
      { unidad: "Por trabajo cerrado", que: "cambio de tablero, puesta a tierra, ampliación" },
      { unidad: "Por visita", que: "diagnóstico de fallas y arreglos chicos" },
    ],
    factores: [
      "Si hay que canalizar en la pared o se pasa por cañería existente.",
      "El estado de la instalación vieja (cables de tela, sin disyuntor).",
      "Urgencias, noches y fines de semana.",
      "Si hace falta certificado o trámite ante la distribuidora.",
    ],
    error: "Cobrar el diagnóstico gratis y después no conseguir el trabajo: poné un precio de visita y descontalo si te contratan.",
  },
  plomeros: {
    cobro: [
      { unidad: "Por visita", que: "pérdidas, destapaciones y arreglos chicos" },
      { unidad: "Por metro de cañería", que: "cañerías nuevas de agua o desagüe" },
      { unidad: "Por artefacto", que: "colocación de inodoros, griferías, termotanques" },
    ],
    factores: [
      "Si hay que romper pared o piso para llegar a la cañería.",
      "El material de la cañería existente (hierro, plomo, termofusión).",
      "La urgencia: una pérdida activa se cobra distinto que un arreglo programado.",
      "Si los materiales los ponés vos o el cliente.",
    ],
    error: "No cobrar el tiempo de buscar la pérdida: a veces lleva más que el arreglo.",
  },
  gasistas: {
    cobro: [
      { unidad: "Por artefacto", que: "conexión de cocina, calefón, termotanque o estufa" },
      { unidad: "Por trabajo cerrado", que: "instalaciones nuevas y reformas con planos" },
      { unidad: "Por prueba", que: "pruebas de hermeticidad y rehabilitaciones" },
    ],
    factores: [
      "Si el trabajo necesita planos y trámite ante la distribuidora.",
      "Ventilaciones y rejillas que haya que adecuar.",
      "Metros de cañería nueva y si va embutida o a la vista.",
      "Tu matrícula: el trabajo matriculado vale más y lo tenés que cobrar.",
    ],
    error: "No cobrar aparte los trámites y las visitas de inspección, que llevan días.",
  },
  pintores: {
    cobro: [
      { unidad: "Por metro cuadrado", que: "paredes y cielorrasos, interior y exterior" },
      { unidad: "Por unidad", que: "puertas, ventanas y rejas" },
      { unidad: "Por ambiente o trabajo cerrado", que: "departamentos chicos o retoques" },
    ],
    factores: [
      "El estado de las paredes: humedad, grietas y enduido suman días.",
      "La altura: escaleras, andamios o silleta.",
      "Cuántas manos de pintura y la calidad de la pintura.",
      "Si hay que mover muebles y proteger pisos.",
    ],
    error: "Cotizar a ojo en lugar de medir los m²: es la causa número uno de perder plata en pintura.",
  },
  albaniles: {
    cobro: [
      { unidad: "Por metro cuadrado", que: "contrapisos, revoques, cerámicos y mampostería" },
      { unidad: "Por jornal o día", que: "arreglos y trabajos difíciles de medir" },
      { unidad: "Por etapa", que: "obras y reformas grandes (obra gruesa, terminaciones)" },
    ],
    factores: [
      "Demolición y retiro de escombros (y quién paga el volquete).",
      "Imprevistos: humedad, cañerías viejas, desniveles.",
      "El acceso a la obra y si hay que subir materiales por escalera.",
      "Si trabajás solo o con ayudante.",
    ],
    error: "No cobrar por avance de obra: si cobrás todo al final, financiás al cliente.",
  },
  "aire-acondicionado": {
    cobro: [
      { unidad: "Por equipo instalado", que: "instalación estándar de split" },
      { unidad: "Por metro extra", que: "caño de cobre y cableado más allá de lo estándar" },
      { unidad: "Por service", que: "limpieza, mantenimiento y carga de gas" },
    ],
    factores: [
      "Las frigorías del equipo.",
      "Trabajo en altura o con silleta.",
      "Metros de caño entre la unidad interior y la exterior.",
      "La temporada: en pleno verano la demanda se dispara.",
    ],
    error: "Incluir metros de caño ilimitados en el precio estándar: definí cuántos entran y cobrá el resto aparte.",
  },
  carpinteros: {
    cobro: [
      { unidad: "Por metro lineal", que: "placares, bajo mesadas y alacenas" },
      { unidad: "Por mueble", que: "muebles a medida y piezas sueltas" },
      { unidad: "Por hora o visita", que: "arreglos, ajustes y colocación" },
    ],
    factores: [
      "El material: melamina, MDF, madera maciza.",
      "Los herrajes (correderas, bisagras con freno, cierres suaves).",
      "Flete y colocación, sobre todo en pisos altos.",
      "Diseños especiales o medidas fuera de lo común.",
    ],
    error: "Arrancar sin seña: la placa se compra antes y la plata la ponés vos.",
  },
  fotografos: {
    cobro: [
      { unidad: "Por hora de cobertura", que: "eventos: casamientos, cumpleaños, empresas" },
      { unidad: "Por sesión", que: "retratos, books, embarazadas, familias" },
      { unidad: "Por foto o por paquete", que: "productos y contenido para redes" },
    ],
    factores: [
      "Las horas de edición: suelen ser más que las de cobertura.",
      "Cuántas fotos editadas entregás y en cuánto tiempo.",
      "Álbumes, impresiones y segundo fotógrafo.",
      "Viáticos y fechas de alta demanda (fin de año, primavera).",
    ],
    error: "Cobrar solo las horas del evento y regalar las de edición: calculá las dos.",
  },
  disenadores: {
    cobro: [
      { unidad: "Por proyecto", que: "logos, identidades de marca, sitios web" },
      { unidad: "Por pieza", que: "flyers, posteos, banners" },
      { unidad: "Por mes (abono)", que: "manejo de redes y contenido fijo" },
    ],
    factores: [
      "Cuántas propuestas y rondas de cambios incluís.",
      "Los archivos que entregás (editables, vectoriales, manual de marca).",
      "El tamaño del cliente y el uso que le va a dar.",
      "La urgencia del pedido.",
    ],
    error: "No limitar las rondas de cambios: el proyecto no termina nunca y el precio por hora se derrumba.",
  },
  fletes: {
    cobro: [
      { unidad: "Por viaje", que: "fletes con origen y destino cerrados" },
      { unidad: "Por hora", que: "mudanzas con carga y descarga" },
      { unidad: "Por ayudante", que: "personal extra para cargar" },
    ],
    factores: [
      "Distancia y peajes.",
      "Pisos por escalera, sin ascensor.",
      "Desarme y armado de muebles, embalaje.",
      "Objetos pesados o delicados (pianos, heladeras, vidrios).",
    ],
    error: "No cobrar el tiempo de espera cuando la mudanza no está lista al llegar.",
  },
  cerrajeros: {
    cobro: [
      { unidad: "Por servicio", que: "aperturas de puertas y autos" },
      { unidad: "Por cerradura", que: "cambio o colocación de cerraduras y cilindros" },
      { unidad: "Por unidad", que: "copias de llaves comunes y codificadas" },
    ],
    factores: [
      "Urgencias, noches, domingos y feriados.",
      "El tipo de cerradura (común, de seguridad, multipunto).",
      "La distancia hasta el domicilio.",
      "Si hay que reforzar o adaptar la puerta.",
    ],
    error: "No aclarar el recargo nocturno antes de ir: genera discusiones en la puerta.",
  },
  herreros: {
    cobro: [
      { unidad: "Por metro cuadrado", que: "rejas, cerramientos y portones" },
      { unidad: "Por trabajo cerrado", que: "escaleras, estructuras, pérgolas" },
      { unidad: "Por visita", que: "soldaduras y arreglos en el lugar" },
    ],
    factores: [
      "El tipo y el espesor del perfil o caño.",
      "Pintura antióxido y terminación.",
      "Colocación en altura o con amure en mampostería.",
      "Automatización de portones.",
    ],
    error: "Mantener el precio semanas: el hierro cambia seguido, poné una validez corta.",
  },
  jardineros: {
    cobro: [
      { unidad: "Por metro cuadrado", que: "corte de pasto y limpieza de terrenos" },
      { unidad: "Por mes (abono)", que: "mantenimiento con visitas fijas" },
      { unidad: "Por trabajo", que: "podas, diseño y armado de canteros" },
    ],
    factores: [
      "Retiro de residuos verdes.",
      "Altura de los árboles y cercos.",
      "El estado del terreno (pasto muy alto, yuyos).",
      "Plantas, tierra y abono, si los ponés vos.",
    ],
    error: "Abonos sin límite de visitas: aclarás cuántas entran por mes.",
  },
  mecanicos: {
    cobro: [
      { unidad: "Por trabajo (tarifa fija)", que: "service, cambio de pastillas, embrague" },
      { unidad: "Por hora de taller", que: "diagnóstico y reparaciones largas" },
      { unidad: "Repuestos aparte", que: "con su precio, original o alternativo" },
    ],
    factores: [
      "Marca y modelo del auto.",
      "Repuestos originales o alternativos.",
      "Las horas de diagnóstico antes de encontrar la falla.",
      "Si el auto necesita grúa o trabajo fuera del taller.",
    ],
    error: "Hacer arreglos extra sin consultar: el cliente después no los quiere pagar.",
  },
  "tecnicos-de-pc": {
    cobro: [
      { unidad: "Por servicio", que: "formateo, limpieza, instalación de programas" },
      { unidad: "Por reparación", que: "cambio de pantallas, baterías, discos" },
      { unidad: "Por diagnóstico", que: "equipos que no se sabe qué tienen" },
    ],
    factores: [
      "El repuesto y su disponibilidad.",
      "Si hay que recuperar o copiar archivos.",
      "Atención a domicilio o en el local.",
      "La garantía que das.",
    ],
    error: "No cobrar el diagnóstico cuando el cliente decide no arreglar el equipo.",
  },
  durlock: {
    cobro: [
      { unidad: "Por metro cuadrado", que: "tabiques, cielorrasos y revestimientos" },
      { unidad: "Por unidad", que: "muebles, nichos y estantes en placa" },
      { unidad: "Por trabajo", que: "reparaciones y arreglos chicos" },
    ],
    factores: [
      "Aislación acústica o térmica (lana de vidrio).",
      "Placas especiales: verde para humedad, roja para fuego.",
      "Altura de techos y cielorrasos con desniveles.",
      "Si la pintura final la hacés vos.",
    ],
    error: "Cobrar el m² igual en un tabique recto que en uno con curvas, buñas o cortes.",
  },
  techistas: {
    cobro: [
      { unidad: "Por metro cuadrado", que: "membranas e impermeabilizantes" },
      { unidad: "Por metro lineal", que: "babetas, zócalos y canaletas" },
      { unidad: "Por visita", que: "reparación puntual de goteras" },
    ],
    factores: [
      "El estado del techo y si hay que sacar la membrana vieja.",
      "El tipo de producto (líquida, asfáltica, geotextil).",
      "Acceso y altura.",
      "Los años de garantía que das.",
    ],
    error: "Dar garantía larga sin aclarar qué cubre: dejá por escrito qué entra y qué no.",
  },
  limpieza: {
    cobro: [
      { unidad: "Por hora y por persona", que: "limpieza de casas y oficinas" },
      { unidad: "Por metro cuadrado", que: "final de obra y limpiezas profundas" },
      { unidad: "Por mes (abono)", que: "servicios con frecuencia fija" },
    ],
    factores: [
      "Productos e insumos: si los llevás vos.",
      "Final de obra, vidrios en altura o tapizados.",
      "Frecuencia: semanal, quincenal o una vez.",
      "Horarios fuera de lo común.",
    ],
    error: "No cobrar el traslado entre trabajos cuando son lejos.",
  },
};
