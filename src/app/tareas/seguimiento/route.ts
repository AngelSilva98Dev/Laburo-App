import { connection } from "next/server";
import { avisar } from "@/lib/avisos";
import { ejecutar, filas } from "@/lib/db";
import { CLIENTE_EJEMPLO, DIAS_SEGUIMIENTO } from "@/lib/datos";
import { enviarEmail, firmaBaja, textoRecordatorio } from "@/lib/email";
import { hoyISO, sumarDias } from "@/lib/formato";
import { urlBase } from "@/lib/url";

/** Días sin entrar a la app para mandar el mail de recordatorio. */
const DIAS_RECORDATORIO = 14;
/** Tope de mails de recordatorio por día (el plan gratis de Resend manda 100 por día). */
const MAX_RECORDATORIOS = 40;

/**
 * Tarea diaria (Vercel Cron, ver vercel.json): a cada trabajador le avisa qué presupuestos
 * llevan 3 días o más sin respuesta, para que le escriba al cliente.
 * Cada presupuesto se avisa una sola vez; los de más de un mes no se avisan.
 */
export async function GET(request: Request) {
  await connection();
  const secreto = process.env.CRON_SECRET;
  // En internet, sin la clave cargada en Vercel la tarea queda cerrada; en la compu se puede probar sin clave.
  const abierta = !secreto && !process.env.VERCEL;
  if (!abierta && (!secreto || request.headers.get("authorization") !== `Bearer ${secreto}`)) {
    return new Response("No autorizado", { status: 401 });
  }

  const hoy = hoyISO();
  const docs = await filas<{ id: string; negocio_id: string; cliente: string; titulo: string }>(
    `SELECT d.id, d.negocio_id, c.nombre AS cliente, d.titulo
     FROM documentos d JOIN clientes c ON c.id = d.cliente_id
     WHERE d.tipo = 'presupuesto' AND d.estado = 'enviado' AND COALESCE(d.aviso_seguimiento, 0) = 0
       AND d.fecha <= ? AND d.fecha >= ? AND c.nombre != ?
     ORDER BY d.fecha`,
    [sumarDias(hoy, -DIAS_SEGUIMIENTO), sumarDias(hoy, -30), CLIENTE_EJEMPLO],
  );

  const porNegocio = new Map<string, typeof docs>();
  for (const d of docs) porNegocio.set(d.negocio_id, [...(porNegocio.get(d.negocio_id) ?? []), d]);

  for (const [negocioId, lista] of porNegocio) {
    const primero = lista[0].cliente.split(" ")[0];
    await avisar(negocioId, {
      tipo: "seguimiento",
      titulo:
        lista.length === 1
          ? `${primero} no respondió tu presupuesto`
          : `${lista.length} clientes no respondieron tu presupuesto`,
      texto:
        lista.length === 1
          ? `Pasaron unos días desde que le mandaste "${lista[0].titulo}". Escribile por WhatsApp: el mensaje ya está listo.`
          : `Pasaron unos días y todavía no te contestaron. Escribiles por WhatsApp: los mensajes ya están listos.`,
      enlace: "/presupuestos/sin-respuesta",
    });
    await ejecutar(
      `UPDATE documentos SET aviso_seguimiento = 1 WHERE id IN (${lista.map(() => "?").join(",")})`,
      lista.map((d) => d.id),
    );
  }

  const recordatorios = await mandarRecordatorios();
  return Response.json({ negocios: porNegocio.size, presupuestos: docs.length, recordatorios });
}

/**
 * A quien hace DIAS_RECORDATORIO días que no entra le manda un mail que le recuerda la app
 * y le pregunta qué le parece. Uno solo por cada racha sin entrar; nunca a quien pidió la baja.
 */
async function mandarRecordatorios() {
  const usuarios = await filas<{ id: string; nombre: string; email: string }>(
    `SELECT id, nombre, email FROM (
       SELECT id, nombre, email, COALESCE(recordatorio_enviado, '') AS enviado,
              COALESCE(NULLIF(ultimo_uso, ''), creado) AS uso
       FROM usuarios
       WHERE email NOT LIKE '%@ejemplo.laburo' AND COALESCE(sin_recordatorios, 0) = 0
     )
     WHERE uso < datetime('now', ?) AND enviado < uso
     ORDER BY uso DESC
     LIMIT ?`,
    [`-${DIAS_RECORDATORIO} days`, MAX_RECORDATORIOS],
  );
  if (!usuarios.length) return 0;
  const base = await urlBase();
  for (const u of usuarios) {
    // Se marca antes de mandar, así un error no hace que le lleguen varios.
    await ejecutar("UPDATE usuarios SET recordatorio_enviado = datetime('now') WHERE id = ?", [u.id]);
    await enviarEmail({
      para: u.email,
      asunto: `${u.nombre.split(" ")[0]}, ¿qué te parece Laburo?`,
      texto: textoRecordatorio(u.nombre.split(" ")[0], base, `${base}/tareas/baja?u=${u.id}&f=${firmaBaja(u.id)}`),
    });
  }
  return usuarios.length;
}
