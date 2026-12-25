import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalculadoraHora } from "@/components/calculadora-hora";
import { CalculoPorHora, InvitacionLaburo } from "@/components/cuanto-cobrar";
import { MarcoPublico, Preguntas } from "@/components/publico";
import { Icono } from "@/components/ui";
import { GUIAS_PRECIO } from "@/lib/precios";
import { precioTexto, REFERENCIAS, REVISADO } from "@/lib/referencias";
import { faqLd, jsonLd, OG_IMAGEN, RUBROS, SITIO } from "@/lib/seo";

/** Guía "cuánto cobra un ..." por rubro: cómo se cobra, cómo calcular tu precio y qué lo sube. */

export function generateStaticParams() {
  return RUBROS.filter((r) => GUIAS_PRECIO[r.slug]).map((r) => ({ rubro: r.slug }));
}

function buscar(slug: string) {
  const r = RUBROS.find((x) => x.slug === slug);
  const g = GUIAS_PRECIO[slug];
  return r && g ? { r, g } : undefined;
}

export async function generateMetadata({ params }: PageProps<"/cuanto-cobrar/[rubro]">): Promise<Metadata> {
  "use cache";
  const d = buscar((await params).rubro);
  if (!d) return {};
  const { r } = d;
  const ref = REFERENCIAS[r.slug];
  const titulo = `¿Cuánto cobra ${r.uno}? ${ref ? "Precios 2026 y calculadora" : "Calculadora de precio por hora"}`;
  const descripcion = ref
    ? `${ref.precios.slice(0, 2).map((p) => `${p.que}: ${precioTexto(p)}`).join(". ")}. Precios de referencia con fuente (${ref.fuente.fecha}) y calculadora gratis para sacar tu precio por hora.`
    : `Calculá gratis cuánto cobrar la hora como ${r.uno.replace(/^una? /, "")}. Además, cómo se cobra en el rubro (${d.g.cobro.map((c) => c.unidad.toLowerCase()).join(", ")}) y qué hace subir el precio.`;
  return {
    title: { absolute: `${titulo} | Laburo` },
    description: descripcion,
    alternates: { canonical: `/cuanto-cobrar/${r.slug}` },
    openGraph: { title: titulo, description: descripcion, url: `/cuanto-cobrar/${r.slug}`, type: "article", images: [OG_IMAGEN] },
  };
}

export default async function CuantoCobrarRubro({ params }: PageProps<"/cuanto-cobrar/[rubro]">) {
  "use cache";
  const d = buscar((await params).rubro);
  if (!d) notFound();
  const { r, g } = d;
  const ref = REFERENCIAS[r.slug];
  const otros = RUBROS.filter((x) => x.slug !== r.slug && GUIAS_PRECIO[x.slug]);

  const preguntas = [
    {
      p: `¿Cuánto cobra ${r.uno}?`,
      r: `${ref ? `Como referencia (${ref.fuente.nombre}, ${ref.fuente.fecha}): ${ref.precios.slice(0, 3).map((p) => `${p.que.charAt(0).toLowerCase() + p.que.slice(1)}, ${precioTexto(p)}`).join("; ")}. ${ref.aclaracion} ` : ""}Depende de la zona, el trabajo y la experiencia, y los valores cambian todos los meses. En general se cobra ${g.cobro.map((c) => `${c.unidad.toLowerCase()} (${c.que})`).join("; ")}. Para no trabajar a pérdida, calculá tu precio mínimo por hora con la calculadora de esta página: usa tus gastos, lo que querés ganar y las horas que realmente se cobran.`,
    },
    ...(ref?.porMes ? [{ p: `¿Cuánto gana ${r.uno} por mes?`, r: ref.porMes.texto }] : []),
    {
      p: "¿Cobro la visita para presupuestar?",
      r: "Es cada vez más común cobrar la visita o el diagnóstico y descontarlo si el cliente te contrata. Así no perdés el tiempo y el viaje cuando no sale el trabajo.",
    },
    {
      p: "¿Cada cuánto actualizo mis precios?",
      r: "Con la inflación, conviene revisarlos todos los meses y ponerle a cada presupuesto una validez corta (5 a 15 días).",
    },
  ];

  return (
    <MarcoPublico>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            faqLd(preguntas),
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Laburo", item: SITIO },
                { "@type": "ListItem", position: 2, name: "Cuánto cobrar", item: `${SITIO}/cuanto-cobrar` },
                { "@type": "ListItem", position: 3, name: r.plural, item: `${SITIO}/cuanto-cobrar/${r.slug}` },
              ],
            },
          ],
        })}
      />

      <article className="mx-auto max-w-3xl px-5 pt-8 pb-14 sm:pt-14">
        <nav aria-label="Estás en" className="mb-4 text-sm text-suave">
          <Link href="/cuanto-cobrar" className="underline underline-offset-2">Cuánto cobrar</Link> › {r.plural}
        </nav>
        <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-5xl">¿Cuánto cobra {r.uno}?</h1>
        <p className="mt-4 text-xl text-suave">
          {ref
            ? "Mirá los precios de referencia, con su fuente, y calculá tu precio por hora con tus números. Más abajo, cómo se cobra en el rubro y qué hace subir el precio."
            : "Depende de tus gastos y de la zona. Poné tus números y calculá tu precio por hora. Más abajo, cómo se cobra en el rubro y qué hace subir el precio."}
        </p>

        {ref && (
          <section className="tarjeta mt-8 p-5 sm:p-6" aria-labelledby="referencia">
            <h2 id="referencia" className="text-2xl font-bold">Precios de referencia</h2>
            <dl className="mt-4 divide-y divide-slate-200">
              {ref.precios.map((p) => (
                <div key={p.que} className="py-3 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                  <dt>{p.que}</dt>
                  <dd className="shrink-0 text-lg font-bold">{precioTexto(p)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3">{ref.aclaracion}</p>
            <p className="mt-3 text-sm text-suave">
              Fuente:{" "}
              <a href={ref.fuente.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">{ref.fuente.nombre}</a>,{" "}
              {ref.fuente.fecha}. Lo revisamos el {REVISADO}. Son valores orientativos: cada uno pone su precio.
            </p>
          </section>
        )}

        {ref?.porMes && (
          <section className="mt-12">
            <h2 className="text-2xl font-bold sm:text-3xl">¿Cuánto gana {r.uno} por mes?</h2>
            <p className="mt-3">{ref.porMes.texto}</p>
            <p className="mt-3 text-sm text-suave">
              Fuente:{" "}
              <a href={ref.porMes.fuente.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">{ref.porMes.fuente.nombre}</a>,{" "}
              {ref.porMes.fuente.fecha}.
            </p>
          </section>
        )}

        <CalculadoraHora />

        <section className="mt-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Cómo se cobra en el rubro</h2>
          <ul className="mt-5 space-y-3">
            {g.cobro.map((c) => (
              <li key={c.unidad} className="tarjeta p-4">
                <p className="font-semibold">{c.unidad}</p>
                <p className="mt-1 text-suave">{c.que.charAt(0).toUpperCase() + c.que.slice(1)}.</p>
              </li>
            ))}
          </ul>
        </section>

        <CalculoPorHora />

        <section className="mt-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Qué sube o baja el precio</h2>
          <ul className="mt-4 space-y-3">
            {g.factores.map((f) => (
              <li key={f} className="flex gap-3">
                <Icono n="check" className="mt-0.5 size-6 shrink-0 text-marca-700" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-2xl border-2 border-amber-200 bg-amber-50 p-5 text-amber-950">
            <p className="font-semibold">El error más común</p>
            <p className="mt-1">{g.error}</p>
          </div>
        </section>

        <InvitacionLaburo rubro={r} />

        <section className="mt-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Preguntas frecuentes</h2>
          <Preguntas preguntas={preguntas} />
          <p className="mt-6 text-suave">
            ¿Ya tenés el precio?{" "}
            <Link href={`/modelo-de-presupuesto/${r.slug}`} className="font-semibold text-marca-700 underline underline-offset-2">
              Usá el modelo de presupuesto para {r.plural}
            </Link>{" "}
            o mirá{" "}
            <Link href={`/para/${r.slug}`} className="font-semibold text-marca-700 underline underline-offset-2">
              cómo Laburo ayuda a {r.plural}
            </Link>
            .
          </p>
        </section>

        <nav aria-labelledby="otros-rubros" className="mt-12">
          <h2 id="otros-rubros" className="text-lg font-bold">Cuánto cobrar en otros rubros</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {otros.map((x) => (
              <li key={x.slug}>
                <Link href={`/cuanto-cobrar/${x.slug}`} className="inline-flex min-h-11 items-center rounded-full border-2 border-slate-200 px-4 text-sm font-medium hover:border-marca-200">
                  {x.plural.charAt(0).toUpperCase() + x.plural.slice(1)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </MarcoPublico>
  );
}
