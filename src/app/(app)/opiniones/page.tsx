import type { Metadata } from "next";
import { BotonAccion } from "@/components/formulario";
import { Encabezado, Vacio } from "@/components/ui";
import { cambiarOpinionOculta } from "@/lib/acciones";
import { requerirSesion } from "@/lib/auth";
import { marcarVistos } from "@/lib/avisos";
import { fechaCorta } from "@/lib/formato";
import { estrellas, opinionesDe, promedioTexto, resumenOpiniones } from "@/lib/opiniones";

export const metadata: Metadata = { title: "Opiniones de tus clientes" };

export default async function Opiniones() {
  const { negocio } = await requerirSesion();
  await marcarVistos(negocio.id, "/opiniones");
  const [lista, r] = await Promise.all([opinionesDe(negocio.id), resumenOpiniones(negocio.id)]);

  return (
    <>
      <Encabezado
        titulo="Opiniones de tus clientes"
        bajada="Las ven los clientes nuevos cuando les mandás un presupuesto. Si alguna no corresponde, la podés ocultar."
        volver={{ href: "/mas", texto: "Más opciones" }}
      />

      {r.cantidad === 0 ? (
        <Vacio
          icono="estrella"
          titulo="Todavía no tenés opiniones"
          texto="Cuando un cliente te termine de pagar, entrá al cobro y tocá «Pedirle su opinión por WhatsApp». Le llega un link para calificarte en un minuto."
        />
      ) : (
        <>
          <div className="tarjeta flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="text-4xl font-bold">{promedioTexto(r.promedio)}</p>
            <div>
              <p className="text-2xl text-amber-500" aria-hidden="true">{estrellas(r.promedio)}</p>
              <p className="text-suave">{r.cantidad === 1 ? "1 opinión" : `${r.cantidad} opiniones`}</p>
            </div>
          </div>
          <ul className="lista mt-4">
            {lista.map((o) => (
              <li key={o.id} className={`flex items-start gap-3 px-4 py-3 ${o.oculta ? "opacity-60" : ""}`}>
                <div className="min-w-0 flex-1">
                  <p className="text-lg text-amber-500" aria-label={`${o.estrellas} de 5`}>{estrellas(o.estrellas)}</p>
                  {o.comentario && <p className="mt-1 whitespace-pre-line">“{o.comentario}”</p>}
                  <p className="mt-1 text-sm text-suave">
                    {o.nombre} · {fechaCorta(o.creado.slice(0, 10))}
                    {o.oculta ? " · Oculta: tus clientes no la ven" : ""}
                  </p>
                </div>
                <form action={cambiarOpinionOculta}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="oculta" value={o.oculta ? "0" : "1"} />
                  <BotonAccion className="btn btn-chico btn-secundario">{o.oculta ? "Mostrar" : "Ocultar"}</BotonAccion>
                </form>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
