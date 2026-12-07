import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { ejecutar, fila } from "./db";

/**
 * Huella de la conexión desde la que se hace un pedido (la IP cifrada, nunca la IP en sí).
 * Sirve para darse cuenta si una opinión "de un cliente" sale desde la misma conexión que usa el dueño del negocio.
 */
export async function huellaPedido(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "";
  if (!ip) return "";
  return createHash("sha256").update(`laburo-conexion:${ip}`).digest("hex").slice(0, 32);
}

/** Anota que el negocio usó la app desde esta conexión (como mucho una vez por hora). */
export async function anotarConexion(negocioId: string, huella: string) {
  if (!huella) return;
  await ejecutar(
    `INSERT INTO conexiones (negocio_id, huella, visto) VALUES (?, ?, datetime('now'))
     ON CONFLICT (negocio_id, huella) DO UPDATE SET visto = datetime('now')
     WHERE conexiones.visto < datetime('now', '-1 hour')`,
    [negocioId, huella],
  );
}

/** ¿El dueño de este negocio usó la app desde esta conexión en los últimos 60 días? */
export async function esConexionDelNegocio(negocioId: string, huella: string) {
  if (!huella) return false;
  return !!(await fila(
    "SELECT 1 AS x FROM conexiones WHERE negocio_id = ? AND huella = ? AND visto > datetime('now', '-60 days')",
    [negocioId, huella],
  ));
}
