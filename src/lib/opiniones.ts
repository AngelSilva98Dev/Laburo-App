import { fila, filas } from "./db";
import { CLIENTE_EJEMPLO } from "./datos";

/** Opiniones que dejan los clientes desde el link del cobro, una por cobro. */

export type Opinion = {
  id: string;
  doc_id: string;
  nombre: string;
  estrellas: number;
  comentario: string;
  creado: string;
  oculta: number;
  /** 1 si salió desde la misma conexión que usa el dueño del negocio. */
  sospechosa: number;
};

const CAMPOS = "id, doc_id, nombre, estrellas, comentario, creado, COALESCE(oculta, 0) AS oculta, COALESCE(sospechosa, 0) AS sospechosa";
/** Lo que ven otros clientes: sin las ocultas ni las de prueba (cliente de ejemplo). */
const PUBLICAS = "COALESCE(oculta, 0) = 0 AND COALESCE(sospechosa, 0) = 0 AND nombre != ?";

/** Opciones para calificar, de mejor a peor: con palabras y caritas, más claras que las estrellas solas. */
export const CALIFICACIONES: [estrellas: number, carita: string, texto: string][] = [
  [5, "🤩", "Excelente"],
  [4, "😀", "Muy bien"],
  [3, "🙂", "Bien"],
  [2, "😐", "Regular"],
  [1, "😞", "Mal"],
];

export function estrellas(n: number) {
  const e = Math.max(0, Math.min(5, Math.round(n)));
  return "★".repeat(e) + "☆".repeat(5 - e);
}

/** "Laura Gómez" → "Laura G.": se muestra así a otros clientes, sin el apellido completo. */
export function nombreCorto(nombre: string) {
  const [primero = "", segundo = ""] = nombre.trim().split(/\s+/);
  return segundo ? `${primero} ${segundo[0].toUpperCase()}.` : primero;
}

/** Todas, para el trabajador (incluidas las ocultas). */
export function opinionesDe(negocioId: string, limite = 100) {
  return filas<Opinion>(`SELECT ${CAMPOS} FROM opiniones WHERE negocio_id = ? ORDER BY creado DESC LIMIT ?`, [negocioId, limite]);
}

/** Las últimas opiniones públicas con comentario, para mostrarle a un cliente nuevo. */
export function opinionesConComentario(negocioId: string, limite = 3) {
  return filas<Opinion>(
    `SELECT ${CAMPOS} FROM opiniones WHERE negocio_id = ? AND comentario != '' AND ${PUBLICAS} ORDER BY creado DESC LIMIT ?`,
    [negocioId, CLIENTE_EJEMPLO, limite],
  );
}

/** Promedio y cantidad. Con publico = true cuenta solo lo que ven otros clientes. */
export async function resumenOpiniones(negocioId: string, publico = false) {
  const r = await fila<{ cantidad: number; promedio: number | null }>(
    `SELECT COUNT(*) AS cantidad, AVG(estrellas) AS promedio FROM opiniones WHERE negocio_id = ? ${publico ? `AND ${PUBLICAS}` : ""}`,
    publico ? [negocioId, CLIENTE_EJEMPLO] : [negocioId],
  );
  return { cantidad: Number(r?.cantidad ?? 0), promedio: Number(r?.promedio ?? 0) };
}

export function opinionDeDoc(docId: string) {
  return fila<Opinion>(`SELECT ${CAMPOS} FROM opiniones WHERE doc_id = ?`, [docId]);
}

/** Promedio con una coma decimal: 4,8. */
export function promedioTexto(p: number) {
  return p.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
