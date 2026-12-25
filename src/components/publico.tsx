import Link from "next/link";
import { Luces } from "./fiestas";
import { Logo } from "./logo";
import { REDES, RUBROS } from "@/lib/seo";

/** Encabezado y pie de las páginas públicas (portada, rubros y guías). */
export function MarcoPublico({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-superficie">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <Link href="/" aria-label="Laburo, ir a la portada"><Logo /></Link>
        <div className="flex items-center gap-1 sm:gap-3">
          <Link href="/ingresar" className="btn btn-chico px-3 text-marca-700">Ingresar</Link>
          <Link href="/registrarse" className="btn btn-primario btn-chico">Crear cuenta</Link>
        </div>
      </header>
      <Luces />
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
        <Link href="/cuanto-cobrar" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2">Calculadora: cuánto cobrar</Link>
        <Link href="/terminos" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2">Términos y condiciones</Link>
        <Link href="/privacidad" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2">Política de privacidad</Link>
      </nav>
      <nav aria-label="Laburo en redes" className="mb-3">
        <p className="mb-1 font-semibold text-tinta">Seguinos</p>
        <ul className="flex justify-center gap-2">
          {REDES.map((r) => (
            <li key={r.nombre}>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Laburo en ${r.nombre}`}
                className="inline-flex size-11 items-center justify-center rounded-full text-tinta hover:bg-marca-50"
              >
                <IconoRed nombre={r.nombre} />
              </a>
            </li>
          ))}
        </ul>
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

/** Logos de las redes, dibujados en el color del texto. */
function IconoRed({ nombre }: { nombre: (typeof REDES)[number]["nombre"] }) {
  const comun = { className: "size-6", viewBox: "0 0 24 24", "aria-hidden": true } as const;
  if (nombre === "Instagram")
    return (
      <svg {...comun} fill="none" stroke="currentColor" strokeWidth={2}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  if (nombre === "TikTok")
    return (
      <svg {...comun} fill="currentColor">
        <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6Z" />
      </svg>
    );
  if (nombre === "YouTube")
    return (
      <svg {...comun} fill="currentColor">
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
      </svg>
    );
  return (
    <svg {...comun} fill="currentColor">
      <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12Z" />
    </svg>
  );
}
