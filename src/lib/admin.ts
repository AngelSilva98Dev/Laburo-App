import { CLIENTE_EJEMPLO } from "./datos";
import { fila, filas } from "./db";

/**
 * Panel del dueño de Laburo (/admin): cuántas personas se registraron y si usan la app.
 *
 * Solo lo ven las cuentas cuyo email esté en la variable ADMIN_EMAILS (separados por coma).
 * Si la variable está vacía, el panel no existe para nadie.
 */
export function esAdmin(email: string) {
  const lista = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return lista.includes(email.toLowerCase());
}

/** Cuentas reales: deja afuera las cuentas de prueba con datos de ejemplo. */
const REALES = "u.email NOT LIKE '%@ejemplo.laburo'";

export type Totales = {
  registrados: number;
  nuevosHoy: number;
  nuevos7: number;
  nuevos30: number;
  activos1: number;
  activos7: number;
  activos30: number;
  presupuestos: number;
  presupuestos30: number;
  aceptados: number;
  rechazados: number;
  cobros: number;
  trabajos: number;
  clientes: number;
  conAvisos: number;
};

export async function totales(): Promise<Totales> {
  const r = await fila<Totales>(
    `WITH n AS (SELECT DISTINCT u.negocio_id AS id FROM usuarios u WHERE ${REALES})
     SELECT
       (SELECT COUNT(*) FROM usuarios u WHERE ${REALES}) AS registrados,
       (SELECT COUNT(*) FROM usuarios u WHERE ${REALES} AND u.creado >= datetime('now', '-1 day')) AS nuevosHoy,
       (SELECT COUNT(*) FROM usuarios u WHERE ${REALES} AND u.creado >= datetime('now', '-7 days')) AS nuevos7,
       (SELECT COUNT(*) FROM usuarios u WHERE ${REALES} AND u.creado >= datetime('now', '-30 days')) AS nuevos30,
       (SELECT COUNT(*) FROM usuarios u WHERE ${REALES} AND u.ultimo_uso >= datetime('now', '-1 day')) AS activos1,
       (SELECT COUNT(*) FROM usuarios u WHERE ${REALES} AND u.ultimo_uso >= datetime('now', '-7 days')) AS activos7,
       (SELECT COUNT(*) FROM usuarios u WHERE ${REALES} AND u.ultimo_uso >= datetime('now', '-30 days')) AS activos30,
       (SELECT COUNT(*) FROM documentos d JOIN n ON n.id = d.negocio_id WHERE d.tipo = 'presupuesto') AS presupuestos,
       (SELECT COUNT(*) FROM documentos d JOIN n ON n.id = d.negocio_id WHERE d.tipo = 'presupuesto' AND d.creado >= datetime('now', '-30 days')) AS presupuestos30,
       (SELECT COUNT(*) FROM documentos d JOIN n ON n.id = d.negocio_id WHERE d.tipo = 'presupuesto' AND d.estado = 'aprobado') AS aceptados,
       (SELECT COUNT(*) FROM documentos d JOIN n ON n.id = d.negocio_id WHERE d.tipo = 'presupuesto' AND d.estado = 'rechazado') AS rechazados,
       (SELECT COUNT(*) FROM documentos d JOIN n ON n.id = d.negocio_id WHERE d.tipo = 'cobro') AS cobros,
       (SELECT COUNT(*) FROM trabajos t JOIN n ON n.id = t.negocio_id) AS trabajos,
       (SELECT COUNT(*) FROM clientes c JOIN n ON n.id = c.negocio_id) AS clientes,
       (SELECT COUNT(DISTINCT p.negocio_id) FROM push_suscripciones p JOIN n ON n.id = p.negocio_id) AS conAvisos`,
  );
  return r!;
}

/** Registros por día en los últimos `dias` días (fecha en hora de Argentina). */
export function registrosPorDia(dias: number) {
  return filas<{ dia: string; cantidad: number }>(
    `SELECT date(u.creado, '-3 hours') AS dia, COUNT(*) AS cantidad
     FROM usuarios u WHERE ${REALES} AND u.creado >= datetime('now', ?)
     GROUP BY dia ORDER BY dia`,
    [`-${dias} days`],
  );
}

export type PorOrigen = { origen: string; registrados: number; ultimos30: number; con_presupuesto: number };

/** Registros por origen, y cuántos de ellos hicieron al menos un presupuesto propio (sin contar el de ejemplo). */
export function registrosPorOrigen() {
  return filas<PorOrigen>(
    `SELECT COALESCE(u.origen, '') AS origen, COUNT(*) AS registrados,
       SUM(u.creado >= datetime('now', '-30 days')) AS ultimos30,
       SUM(EXISTS (SELECT 1 FROM documentos d JOIN clientes c ON c.id = d.cliente_id
                   WHERE d.negocio_id = u.negocio_id AND d.tipo = 'presupuesto' AND c.nombre != ?)) AS con_presupuesto
     FROM usuarios u WHERE ${REALES}
     GROUP BY 1 ORDER BY origen = '', registrados DESC`,
    [CLIENTE_EJEMPLO],
  );
}

/** Primera página que vieron los que se registraron. */
export function registrosPorEntrada(limite = 8) {
  return filas<{ entrada: string; registrados: number }>(
    `SELECT u.entrada, COUNT(*) AS registrados FROM usuarios u
     WHERE ${REALES} AND COALESCE(u.entrada, '') != '' GROUP BY 1 ORDER BY 2 DESC LIMIT ?`,
    [limite],
  );
}

export type Cuenta = {
  nombre: string;
  email: string;
  negocio: string;
  rubro: string;
  creado: string;
  ultimo_uso: string;
  origen: string;
  presupuestos: number;
  clientes: number;
};

/** Últimas cuentas creadas, con cuánto usaron la app. */
export function ultimasCuentas(limite = 50) {
  return filas<Cuenta>(
    `SELECT u.nombre, u.email, n.nombre AS negocio, n.rubro, u.creado, COALESCE(u.ultimo_uso, '') AS ultimo_uso, COALESCE(u.origen, '') AS origen,
       (SELECT COUNT(*) FROM documentos d WHERE d.negocio_id = n.id AND d.tipo = 'presupuesto') AS presupuestos,
       (SELECT COUNT(*) FROM clientes c WHERE c.negocio_id = n.id) AS clientes
     FROM usuarios u JOIN negocios n ON n.id = u.negocio_id
     WHERE ${REALES} ORDER BY u.creado DESC LIMIT ?`,
    [limite],
  );
}
