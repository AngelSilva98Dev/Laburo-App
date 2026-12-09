import Link from "next/link";
import { Logo } from "./logo";
import { RUBROS } from "@/lib/seo";

/** Encabezado y pie de las páginas públicas (portada, rubros y guías). */
export function MarcoPublico({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-superficie">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <Link href="/" aria-label="Laburo, ir a la portada"><Logo /></Link>
        <Link href="/ingresar" className="btn btn-secundario btn-chico">Ingresar</Link>
      </header>
      <main>{children}</main>
      <PiePublico />
    </div>
  );
}

export function PiePublico() {
  return (
    <footer className="border-t border-slate-200 px-5 py-8 text-center text-suave">
      <nav aria-label="Laburo para cada rubro" className="mx-auto mb-5 max-w-3xl">
        <p className="mb-2 font-semibold text-tinta">Laburo para cada rubro</p>
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1">
          {RUBROS.map((r) => (
            <li key={r.slug}>
              <Link href={`/para/${r.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-2">
                {r.plural.charAt(0).toUpperCase() + r.plural.slice(1)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label="Más información" className="mb-3 flex flex-wrap justify-center gap-x-6 gap-y-1">
        <Link href="/como-hacer-un-presupuesto" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2">Cómo hacer un presupuesto</Link>
        <Link href="/modelo-de-presupuesto" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2">Modelos de presupuesto gratis</Link>
        <Link href="/terminos" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2">Términos y condiciones</Link>
        <Link href="/privacidad" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2">Política de privacidad</Link>
      </nav>
      Laburo · Hecho en Argentina
    </footer>
  );
}

/** Preguntas frecuentes que se abren con un toque. */
export function Preguntas({ preguntas }: { preguntas: { p: string; r: string }[] }) {
  return (
    <div className="mt-6 space-y-3">
      {preguntas.map((q) => (
        <details key={q.p} className="tarjeta group p-0">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 p-5 text-lg font-bold">
            {q.p}
            <span aria-hidden="true" className="text-marca-700 transition group-open:rotate-45">+</span>
          </summary>
          <p className="px-5 pb-5 text-suave">{q.r}</p>
        </details>
      ))}
    </div>
  );
}
