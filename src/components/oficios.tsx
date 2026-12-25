import Link from "next/link";
import { RUBROS, type Rubro } from "@/lib/seo";

/** Los que se muestran de entrada; el resto queda en "Ver más oficios". */
const PRINCIPALES = ["electricistas", "plomeros", "gasistas", "pintores", "albaniles", "aire-acondicionado", "carpinteros", "jardineros"];

/** Nombre corto para el botón: "techistas e impermeabilizadores" → "Techistas". */
const corto = (s: string) => s[0].toUpperCase() + s.slice(1).split(/ [ye] /)[0];

function Opciones({ rubros }: { rubros: Rubro[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {rubros.map((r) => (
        <li key={r.slug}>
          <Link
            href={`/presupuestos/nuevo?modelo=${r.slug}`}
            className="flex h-full min-h-14 items-center rounded-xl border-2 border-slate-200 bg-superficie px-3 py-2 leading-snug font-semibold transition hover:border-marca-600 active:scale-[0.98]"
          >
            {corto(r.plural)}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Elegir el oficio para arrancar el presupuesto con un modelo ya armado. */
export function ElegirOficio() {
  return (
    <>
      <Opciones rubros={PRINCIPALES.flatMap((s) => RUBROS.find((r) => r.slug === s) ?? [])} />
      <details className="desplegable mt-1">
        <summary>Ver más oficios</summary>
        <Opciones rubros={RUBROS.filter((r) => !PRINCIPALES.includes(r.slug))} />
      </details>
    </>
  );
}
