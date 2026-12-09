import { BotonCopiar } from "@/components/formulario";
import { Icono } from "@/components/ui";
import { textoModelo } from "@/lib/seo";
import { BotonImprimirModelo } from "./modelo-imprimir";

/** Un presupuesto en blanco con los ítems del rubro, para imprimir o copiar y completar a mano. */
export function ModeloPresupuesto({ ejemplo, items, titulo }: { ejemplo: string; items: string[]; titulo: string }) {
  const linea = <span className="inline-block w-28 border-b border-slate-400 align-bottom sm:w-40" />;
  return (
    <>
      <figure className="tarjeta imprimir-solo p-5 sm:p-8" aria-label={titulo}>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-slate-200 pb-4">
          <div className="space-y-1.5 text-sm">
            <p className="text-lg font-bold">Tu nombre o negocio {linea}</p>
            <p>Tel. {linea}</p>
            <p>CUIT {linea}</p>
          </div>
          <div className="space-y-1.5 text-sm sm:text-right">
            <p className="text-lg font-bold">PRESUPUESTO Nº ____</p>
            <p>Fecha: __/__/____</p>
            <p>Válido por ____ días</p>
          </div>
        </div>
        <div className="space-y-1.5 py-4 text-sm">
          <p>Para: {linea}</p>
          <p>Dirección: {linea}</p>
          <p className="pt-2 text-base font-bold">Trabajo: {ejemplo}</p>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-slate-300 text-left">
              <th className="py-2 font-semibold">Detalle</th>
              <th className="w-16 py-2 text-center font-semibold">Cant.</th>
              <th className="w-28 py-2 text-right font-semibold">Precio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {items.map((it) => (
              <tr key={it}>
                <td className="py-2.5">{it}</td>
                <td className="py-2.5 text-center">___</td>
                <td className="py-2.5 text-right">$ ________</td>
              </tr>
            ))}
            <tr>
              <td className="py-2.5 text-suave">(agregá lo que haga falta)</td>
              <td className="py-2.5 text-center">___</td>
              <td className="py-2.5 text-right">$ ________</td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-300 text-base font-bold">
              <td className="py-3" colSpan={2}>TOTAL</td>
              <td className="py-3 text-right">$ ________</td>
            </tr>
          </tfoot>
        </table>
        <div className="mt-3 space-y-1.5 text-sm">
          <p>Seña: ____% para reservar la fecha.</p>
          <p>Forma de pago: efectivo / transferencia al alias {linea}</p>
          <p>Garantía: {linea}</p>
        </div>
        <figcaption className="mt-5 border-t border-slate-200 pt-3 text-center text-xs text-suave">
          Modelo gratis de laburoapp.com.ar · Documento no válido como factura
        </figcaption>
      </figure>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <BotonImprimirModelo />
        <BotonCopiar texto={textoModelo({ ejemplo, items })}>
          <Icono n="copiar" className="size-5" /> Copiar como texto
        </BotonCopiar>
      </div>
    </>
  );
}
