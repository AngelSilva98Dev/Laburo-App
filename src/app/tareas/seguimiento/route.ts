import { connection } from "next/server";
import { avisar } from "@/lib/avisos";
import { ejecutar, filas } from "@/lib/db";
import { CLIENTE_EJEMPLO, DIAS_SEGUIMIENTO } from "@/lib/datos";
import { hoyISO, sumarDias } from "@/lib/formato";

/**
 * Tarea diaria (Vercel Cron, ver vercel.json): a cada trabajador le avisa qué presupuestos
 * llevan 3 días o más sin respuesta, para que le escriba al cliente.
 * Cada presupuesto se avisa una sola vez; los de más de un mes no se avisan.
 */
export async function GET(request: Request) {
  await connection();
  const secreto = process.env.CRON_SECRET;
  if (secreto && request.headers.get("authorization") !== `Bearer ${secreto}`) {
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

  return Response.json({ negocios: porNegocio.size, presupuestos: docs.length });
}
