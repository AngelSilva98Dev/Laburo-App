import type { Metadata } from "next";
import Link from "next/link";
import { CalculadoraHora } from "@/components/calculadora-hora";
import { CalculoPorHora, InvitacionLaburo, PASOS_CALCULO } from "@/components/cuanto-cobrar";
import { MarcoPublico } from "@/components/publico";
import { Icono } from "@/components/ui";
import { GUIAS_PRECIO } from "@/lib/precios";
import { jsonLd, OG_IMAGEN, RUBROS, SITIO } from "@/lib/seo";

const TITULO = "Cuánto cobrar por tu trabajo: calculadora de precio por hora";
const DESCRIPCION =
  "Calculadora gratis: poné tus gastos y cuánto querés ganar, y sabé cuánto cobrar la hora. Con guías y precios de referencia para electricistas, plomeros, pintores, albañiles, fotógrafos y más.";

export const metadata: Metadata = {
  title: { absolute: `${TITULO} | Laburo` },
  description: DESCRIPCION,
  alternates: { canonical: "/cuanto-cobrar" },
  openGraph: { title: TITULO, description: DESCRIPCION, url: "/cuanto-cobrar", images: [OG_IMAGEN] },
};

export default function CuantoCobrar() {
  return (
    <MarcoPublico>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "HowTo",
              name: "Cómo calcular tu precio por hora",
              step: PASOS_CALCULO.map((p, i) => ({ "@type": "HowToStep", position: i + 1, name: p.t, text: p.d })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Laburo", item: SITIO },
                { "@type": "ListItem", position: 2, name: "Cuánto cobrar", item: `${SITIO}/cuanto-cobrar` },
              ],
            },
          ],
        })}
      />
      <article className="mx-auto max-w-3xl px-5 pt-8 pb-14 sm:pt-14">
        <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-5xl">Cuánto cobrar por tu trabajo</h1>
        <p className="mt-4 text-xl text-suave">
          Poné tus números y mirá cuánto tenés que cobrar la hora para no trabajar a pérdida. Después, elegí tu rubro para ver cómo se cobra.
        </p>

        <CalculadoraHora />

        <nav aria-labelledby="por-rubro" className="mt-12">
          <h2 id="por-rubro" className="text-2xl font-bold">Guías por rubro</h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RUBROS.filter((r) => GUIAS_PRECIO[r.slug]).map((r) => (
              <li key={r.slug}>
                <Link href={`/cuanto-cobrar/${r.slug}`} className="tarjeta flex min-h-14 items-center justify-between gap-2 p-4 font-semibold transition hover:border-marca-200">
                  ¿Cuánto cobra {r.uno}?
                  <Icono n="derecha" className="size-5 shrink-0 text-marca-700" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <CalculoPorHora />
        <InvitacionLaburo />
      </article>
    </MarcoPublico>
  );
}
