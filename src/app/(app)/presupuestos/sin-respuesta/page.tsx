import type { Metadata } from "next";
import Link from "next/link";
import { BotonWhatsApp } from "@/components/formulario";
import { Encabezado, Icono, Vacio } from "@/components/ui";
import { marcarRecordado } from "@/lib/acciones";
import { requerirSesion } from "@/lib/auth";
import { presupuestosSinRespuesta } from "@/lib/datos";
import { diasEntre, dinero, fechaCorta, hoyISO, linkWhatsApp, mensajeSeguimiento } from "@/lib/formato";
import { urlBase } from "@/lib/url";

export const metadata: Metadata = { title: "Presupuestos para insistir" };

/**
 * Presupuestos que el cliente no respondió en 3 días o más, con un botón de WhatsApp
 * para preguntarle con buena onda si lo vio. Cada uno queda marcado como "escrito hoy".
 */
export default async function PresupuestosSinRespuesta() {
  const { negocio } = await requerirSesion();
  const hoy = hoyISO();
  const [docs, base] = await Promise.all([presupuestosSinRespuesta(negocio.id, hoy), urlBase()]);
  const pendientes = docs.filter((d) => d.ultimo_recordatorio !== hoy).length;

  return (
    <>
      <Encabezado
        titulo="Para insistir"
        volver={{ href: "/presupuestos", texto: "Presupuestos" }}
        bajada={
          docs.length > 0
            ? pendientes > 0
              ? `Estos clientes no respondieron hace días. Un mensajito a tiempo ayuda a cerrar el trabajo. Te quedan ${pendientes} por escribir hoy.`
              : "Ya les escribiste a todos hoy. ¡Bien ahí!"
            : undefined
        }
      />

      {docs.length === 0 ? (
        <Vacio
          icono="check"
          titulo="No hay presupuestos esperando"
          texto="Cuando un cliente lleve 3 días sin responder un presupuesto, va a aparecer acá para que le escribas."
        >
          <Link href="/presupuestos" className="btn btn-secundario">Ver todos los presupuestos</Link>
        </Vacio>
      ) : (
        <ul className="space-y-3">
          {docs.map((d) => {
            const escrito = d.ultimo_recordatorio === hoy;
            const dias = diasEntre(d.fecha, hoy);
            return (
              <li key={d.id} className="tarjeta">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/presupuestos/${d.id}`} className="font-semibold text-marca-700 underline underline-offset-2">
                      {d.cliente_nombre}
                    </Link>
                    <p className="truncate text-sm text-suave">{d.titulo}</p>
                    <p className="text-sm text-amber-900">
                      Lo mandaste el {fechaCorta(d.fecha)} · hace {dias} días
                    </p>
                  </div>
                  <p className="text-lg font-bold whitespace-nowrap">{dinero(d.total, d.moneda)}</p>
                </div>
                {!d.cliente_telefono ? (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
                    Este cliente no tiene celular cargado.{" "}
                    <Link href={`/clientes/${d.cliente_id}/editar`} className="font-semibold text-marca-700 underline">Agregalo</Link>
                  </p>
                ) : escrito ? (
                  <p className="mt-3 flex items-center gap-2 font-semibold text-emerald-900">
                    <Icono n="check" className="size-5" /> Ya le escribiste hoy
                  </p>
                ) : (
                  <BotonWhatsApp
                    href={linkWhatsApp(d.cliente_telefono, mensajeSeguimiento(d, negocio.nombre, `${base}/p/${d.token}`))}
                    alEnviar={marcarRecordado.bind(null, d.id)}
                    className="btn btn-wa mt-3 w-full"
                  >
                    <Icono n="whatsapp" /> Escribirle a {d.cliente_nombre.split(" ")[0]}
                  </BotonWhatsApp>
                )}
                {d.ultimo_recordatorio && !escrito && (
                  <p className="ayuda">Última vez que le escribiste: {fechaCorta(d.ultimo_recordatorio)}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
