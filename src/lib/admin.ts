import { CLIENTE_EJEMPLO } from "./datos";
import { fila, filas } from "./db";

/**
 * Panel del dueño de Laburo (/admin): cuántas personas se registraron y si usan la app.
 *
 * Solo lo ven las cuentas cuyo email esté en la variable ADMIN_EMAILS (separados por coma).
 * Si la variable está vacía, el panel no existe para nadie.
 */
const ADMINS = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export function esAdmin(email: string) {
  return ADMINS.includes(email.toLowerCase());
}

const texto = (s: string) => `'${s.replaceAll("'", "''")}'`;

/** Cuentas reales: deja afuera las cuentas de prueba con datos de ejemplo y las del dueño de Laburo. */
const REALES = `u.email NOT LIKE '%@ejemplo.laburo' AND lower(u.email) NOT IN (${ADMINS.map(texto).join(", ")})`;

/** Clientes cargados por la persona (sin el que crea la app con el presupuesto de ejemplo). */
const CLIENTES = `(SELECT * FROM clientes WHERE nombre != ${texto(CLIENTE_EJEMPLO)})`;

/** Presupuestos propios (sin el de ejemplo). */
const PRESUPUESTOS = `(SELECT d.* FROM documentos d JOIN ${CLIENTES} c ON c.id = d.cliente_id WHERE d.tipo = 'presupuesto')`;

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
       (SELECT COUNT(*) FROM ${PRESUPUESTOS} d JOIN n ON n.id = d.negocio_id) AS presupuestos,
       (SELECT COUNT(*) FROM ${PRESUPUESTOS} d JOIN n ON n.id = d.negocio_id WHERE d.creado >= datetime('now', '-30 days')) AS presupuestos30,
       (SELECT COUNT(*) FROM ${PRESUPUESTOS} d JOIN n ON n.id = d.negocio_id WHERE d.estado = 'aprobado') AS aceptados,
       (SELECT COUNT(*) FROM ${PRESUPUESTOS} d JOIN n ON n.id = d.negocio_id WHERE d.estado = 'rechazado') AS rechazados,
       (SELECT COUNT(*) FROM documentos d JOIN n ON n.id = d.negocio_id WHERE d.tipo = 'cobro') AS cobros,
       (SELECT COUNT(*) FROM trabajos t JOIN n ON n.id = t.negocio_id) AS trabajos,
       (SELECT COUNT(*) FROM ${CLIENTES} c JOIN n ON n.id = c.negocio_id) AS clientes,
       (SELECT COUNT(DISTINCT p.negocio_id) FROM push_suscripciones p JOIN n ON n.id = p.negocio_id) AS conAvisos`,
  );
  return r!;
}

export type Camino = {
  registrados: number;
  conCliente: number;
  conPresupuesto: number;
  enviaron: number;
  aceptados: number;
  /** Cuentas con más de una semana, y cuántas de ellas entraron después de esa primera semana. */
  antiguos: number;
  volvieron: number;
};

/** Cuántas cuentas llegaron a cada paso, desde que se registran hasta que un cliente les acepta un presupuesto. */
export async function camino(): Promise<Camino> {
  const r = await fila<Camino>(
    `SELECT COUNT(*) AS registrados,
       COALESCE(SUM(EXISTS (SELECT 1 FROM ${CLIENTES} c WHERE c.negocio_id = u.negocio_id)), 0) AS conCliente,
       COALESCE(SUM(EXISTS (SELECT 1 FROM ${PRESUPUESTOS} d WHERE d.negocio_id = u.negocio_id)), 0) AS conPresupuesto,
       COALESCE(SUM(EXISTS (SELECT 1 FROM ${PRESUPUESTOS} d WHERE d.negocio_id = u.negocio_id AND d.estado != 'borrador')), 0) AS enviaron,
       COALESCE(SUM(EXISTS (SELECT 1 FROM ${PRESUPUESTOS} d WHERE d.negocio_id = u.negocio_id AND d.estado = 'aprobado')), 0) AS aceptados,
       COALESCE(SUM(u.creado <= datetime('now', '-7 days')), 0) AS antiguos,
       COALESCE(SUM(u.creado <= datetime('now', '-7 days') AND COALESCE(u.ultimo_uso, '') >= datetime(u.creado, '+7 days')), 0) AS volvieron
     FROM usuarios u WHERE ${REALES}`,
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
       SUM(EXISTS (SELECT 1 FROM ${PRESUPUESTOS} d WHERE d.negocio_id = u.negocio_id)) AS con_presupuesto
     FROM usuarios u WHERE ${REALES}
     GROUP BY 1 ORDER BY origen = '', registrados DESC`,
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
  enviados: number;
  clientes: number;
};

/** Últimas cuentas creadas, con cuánto usaron la app. */
export function ultimasCuentas(limite = 50) {
  return filas<Cuenta>(
    `SELECT u.nombre, u.email, n.nombre AS negocio, n.rubro, u.creado, COALESCE(u.ultimo_uso, '') AS ultimo_uso, COALESCE(u.origen, '') AS origen,
       (SELECT COUNT(*) FROM ${PRESUPUESTOS} d WHERE d.negocio_id = n.id) AS presupuestos,
       (SELECT COUNT(*) FROM ${PRESUPUESTOS} d WHERE d.negocio_id = n.id AND d.estado != 'borrador') AS enviados,
       (SELECT COUNT(*) FROM ${CLIENTES} c WHERE c.negocio_id = n.id) AS clientes
     FROM usuarios u JOIN negocios n ON n.id = u.negocio_id
     WHERE ${REALES} ORDER BY u.creado DESC LIMIT ?`,
    [limite],
  );
}
