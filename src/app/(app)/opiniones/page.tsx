import type { Metadata } from "next";
import { BotonAccion } from "@/components/formulario";
import Link from "next/link";
import { Encabezado, Icono, Vacio } from "@/components/ui";
import { cambiarOpinionOculta } from "@/lib/acciones";
import { requerirSesion } from "@/lib/auth";
import { marcarVistos } from "@/lib/avisos";
import { fechaCorta } from "@/lib/formato";
import { estrellas, opinionesDe, promedioTexto, resumenOpiniones } from "@/lib/opiniones";

export const metadata: Metadata = { title: "Opiniones de tus clientes" };

export default async function Opiniones() {
  const { negocio } = await requerirSesion();
  await marcarVistos(negocio.id, "/opiniones");
  const [lista, r] = await Promise.all([opinionesDe(negocio.id), resumenOpiniones(negocio.id, true)]);

  return (
    <>
      <Encabezado
        titulo="Opiniones de tus clientes"
        bajada="Las ven los clientes nuevos cuando les mandás un presupuesto. Si alguna no corresponde, la podés ocultar."
        volver={{ href: "/mas", texto: "Más opciones" }}
      />

      {lista.length === 0 ? (
        <Vacio
          icono="estrella"
          titulo="Todavía no tenés opiniones"
          texto="Cuando un cliente te termine de pagar, entrá al cobro y tocá «Pedirle su opinión por WhatsApp». Le llega un link para calificarte en un minuto."
        />
      ) : (
        <>
          {r.cantidad > 0 && <div className="tarjeta flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="text-4xl font-bold">{promedioTexto(r.promedio)}</p>
            <div>
              <p className="text-2xl text-amber-500" aria-hidden="true">{estrellas(r.promedio)}</p>
              <p className="text-suave">{r.cantidad === 1 ? "1 opinión" : `${r.cantidad} opiniones`} a la vista de tus clientes</p>
            </div>
          </div>}
          <Link href="/mi-perfil" className="tarjeta mt-4 flex items-center gap-3 hover:bg-slate-50">
            <Icono n="ojo" className="size-6 shrink-0 text-marca-700" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{negocio.perfil_activo ? "Mirá tus opiniones en tu perfil público" : "Mostrá tus opiniones en un perfil público"}</span>
              <span className="block text-sm text-suave">Una página para compartir en WhatsApp o Instagram y conseguir clientes nuevos.</span>
            </span>
            <Icono n="derecha" className="size-5 text-slate-400" />
          </Link>
          <ul className="lista mt-4">
            {lista.map((o) => (
              <li key={o.id} className={`flex items-start gap-3 px-4 py-3 ${o.oculta ? "opacity-60" : ""}`}>
                <div className="min-w-0 flex-1">
                  <p className="text-lg text-amber-500" aria-label={`${o.estrellas} de 5`}>{estrellas(o.estrellas)}</p>
                  {o.comentario && <p className="mt-1 whitespace-pre-line">“{o.comentario}”</p>}
                  <p className="mt-1 text-sm text-suave">
                    {o.nombre} · {fechaCorta(o.creado.slice(0, 10))}
                    {o.oculta && !o.sospechosa ? " · Oculta: tus clientes no la ven" : ""}
                  </p>
                  {o.sospechosa ? (
                    <p className="mt-1 text-sm font-semibold text-amber-900">
                      Desde tu misma conexión: se envió desde el mismo wifi o celular que usás para Laburo, así que no se muestra ni cuenta en tu promedio.
                    </p>
                  ) : null}
                </div>
                {!o.sospechosa && <form action={cambiarOpinionOculta}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="oculta" value={o.oculta ? "0" : "1"} />
                  <BotonAccion className="btn btn-chico btn-secundario">{o.oculta ? "Mostrar" : "Ocultar"}</BotonAccion>
                </form>}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
