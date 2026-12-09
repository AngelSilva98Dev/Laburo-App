import type { Metadata } from "next";
import Link from "next/link";
import { ModeloPresupuesto } from "@/components/modelo-presupuesto";
import { MarcoPublico } from "@/components/publico";
import { Icono } from "@/components/ui";
import { jsonLd, MODELO_GENERAL, OG_IMAGEN, RUBROS, SITIO } from "@/lib/seo";

const TITULO = "Modelos de presupuesto gratis para imprimir o copiar";
const DESCRIPCION =
  "Modelos de presupuesto de trabajo gratis para cada rubro: electricistas, plomeros, pintores, gasistas, carpinteros, fotógrafos y más. Listos para imprimir, guardar en PDF o copiar.";

export const metadata: Metadata = {
  title: { absolute: `${TITULO} | Laburo` },
  description: DESCRIPCION,
  alternates: { canonical: "/modelo-de-presupuesto" },
  openGraph: { title: TITULO, description: DESCRIPCION, url: "/modelo-de-presupuesto", images: [OG_IMAGEN] },
};

export default function Modelos() {
  return (
    <MarcoPublico>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Laburo", item: SITIO },
            { "@type": "ListItem", position: 2, name: "Modelos de presupuesto", item: `${SITIO}/modelo-de-presupuesto` },
          ],
        })}
      />
      <article className="mx-auto max-w-3xl px-5 pt-8 pb-14 sm:pt-14">
        <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-5xl">Modelos de presupuesto gratis</h1>
        <p className="mt-4 text-xl text-suave">
          Elegí tu rubro y llevate un modelo con los ítems típicos y consejos para que no te falte nada. O usá el modelo general de abajo.
        </p>

        <nav aria-labelledby="por-rubro" className="mt-8">
          <h2 id="por-rubro" className="text-2xl font-bold">Modelos por rubro</h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RUBROS.map((r) => (
              <li key={r.slug}>
                <Link href={`/modelo-de-presupuesto/${r.slug}`} className="tarjeta flex min-h-14 items-center justify-between gap-2 p-4 font-semibold transition hover:border-marca-200">
                  Presupuesto para {r.plural}
                  <Icono n="derecha" className="size-5 shrink-0 text-marca-700" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-bold">Modelo de presupuesto general</h2>
          <ModeloPresupuesto ejemplo={MODELO_GENERAL.ejemplo} items={MODELO_GENERAL.items} titulo="Modelo de presupuesto general" />
        </section>

        <section className="tarjeta mt-12 border-2 border-marca-200 p-6">
          <h2 className="text-2xl font-bold">¿Cansado de completar a mano?</h2>
          <p className="mt-2 text-suave">
            Con Laburo armás el presupuesto en el celular en un minuto, el total se calcula solo y lo mandás por WhatsApp. Tu cliente lo acepta con un toque. Gratis.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link href="/registrarse" className="btn btn-primario text-lg">Crear mi cuenta gratis</Link>
            <Link href="/como-hacer-un-presupuesto" className="btn btn-secundario text-lg">Cómo hacer un presupuesto</Link>
          </div>
        </section>
      </article>
    </MarcoPublico>
  );
}
