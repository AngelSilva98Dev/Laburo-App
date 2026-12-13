import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ModeloPresupuesto } from "@/components/modelo-presupuesto";
import { MarcoPublico, Preguntas } from "@/components/publico";
import { Icono } from "@/components/ui";
import { faqLd, jsonLd, OG_IMAGEN, RUBROS, SITIO } from "@/lib/seo";

/** Un modelo de presupuesto por rubro, para imprimir o copiar. Termina invitando a hacerlo en Laburo. */

export function generateStaticParams() {
  return RUBROS.map((r) => ({ rubro: r.slug }));
}

function buscar(slug: string) {
  return RUBROS.find((r) => r.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/modelo-de-presupuesto/[rubro]">): Promise<Metadata> {
  "use cache";
  const r = buscar((await params).rubro);
  if (!r) return {};
  const titulo = `Modelo de presupuesto para ${r.plural}`;
  const descripcion = `Modelo de presupuesto gratis para ${r.plural}: listo para imprimir, guardar en PDF o copiar. Con los ítems típicos, consejos y qué no te puede faltar.`;
  return {
    title: { absolute: `${titulo} (gratis, para imprimir o copiar) | Laburo` },
    description: descripcion,
    alternates: { canonical: `/modelo-de-presupuesto/${r.slug}` },
    openGraph: { title: titulo, description: descripcion, url: `/modelo-de-presupuesto/${r.slug}`, type: "article", images: [OG_IMAGEN] },
  };
}

export default async function ModeloRubro({ params }: PageProps<"/modelo-de-presupuesto/[rubro]">) {
  "use cache";
  const r = buscar((await params).rubro);
  if (!r) notFound();
  const otros = RUBROS.filter((x) => x.slug !== r.slug);

  const preguntas = [
    {
      p: `¿Qué tiene que tener un presupuesto de ${r.uno}?`,
      r: `Tus datos y los del cliente, número y fecha, el detalle del trabajo ítem por ítem (por ejemplo: ${r.items.slice(0, 2).join(" y ").toLowerCase()}), el total, la validez y la forma de pago.`,
    },
    {
      p: "¿Cuántos días de validez le pongo?",
      r: "Lo más común es entre 5 y 15 días. Si los materiales cambian de precio seguido, conviene un plazo corto y actualizarlo si el cliente tarda en decidirse.",
    },
    {
      p: "¿Cómo lo mando por WhatsApp?",
      r: "Podés copiar este modelo como texto y pegarlo en el chat. Más prolijo: armalo en Laburo y mandá un link; tu cliente lo abre, lo ve con tus datos y lo acepta desde el celular.",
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
                { "@type": "ListItem", position: 2, name: "Modelos de presupuesto", item: `${SITIO}/modelo-de-presupuesto` },
                { "@type": "ListItem", position: 3, name: `Para ${r.plural}`, item: `${SITIO}/modelo-de-presupuesto/${r.slug}` },
              ],
            },
          ],
        })}
      />

      <article className="mx-auto max-w-3xl px-5 pt-8 pb-14 sm:pt-14">
        <nav aria-label="Estás en" className="mb-4 text-sm text-suave">
          <Link href="/modelo-de-presupuesto" className="underline underline-offset-2">Modelos de presupuesto</Link> › {r.plural}
        </nav>
        <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-5xl">Modelo de presupuesto para {r.plural}</h1>
        <p className="mt-4 text-xl text-suave">
          Un modelo gratis para {r.trabajos}. Imprimilo, guardalo en PDF o copialo como texto y completalo con tus precios.
        </p>

        <div className="mt-8">
          <ModeloPresupuesto ejemplo={r.ejemplo} items={r.items} titulo={`Modelo de presupuesto para ${r.plural}`} />
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Consejos para el presupuesto de {r.uno}</h2>
          <ul className="mt-4 space-y-3">
            {r.consejos.map((c) => (
              <li key={c} className="flex gap-3">
                <Icono n="check" className="mt-0.5 size-6 shrink-0 text-marca-700" />
                <span>{c}</span>
              </li>
            ))}
            <li className="flex gap-3">
              <Icono n="check" className="mt-0.5 size-6 shrink-0 text-marca-700" />
              <span>Mandalo el mismo día que viste el trabajo: el que contesta primero suele quedarse con el cliente.</span>
            </li>
          </ul>
        </section>

        <section className="tarjeta mt-12 border-2 border-marca-200 p-6">
          <h2 className="text-2xl font-bold">Más rápido: hacelo en Laburo, gratis</h2>
          <ul className="mt-4 space-y-2">
            {[
              "Guardás tus precios una vez y armás cada presupuesto en un minuto.",
              "El total se calcula solo, sin errores de cuentas.",
              "Lo mandás por WhatsApp y tu cliente lo acepta con un toque.",
              "Te avisa si no te contestan, y después anotás señas y pagos.",
            ].map((t) => (
              <li key={t} className="flex gap-3"><Icono n="check" className="mt-0.5 size-6 shrink-0 text-marca-700" /> {t}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/registrarse" className="btn btn-primario text-lg">Crear mi cuenta gratis</Link>
            <Link href={`/para/${r.slug}`} className="btn btn-secundario text-lg">Laburo para {r.plural}</Link>
          </div>
          <p className="mt-3 text-sm text-suave">Sin tarjeta y sin bajar nada.</p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Preguntas frecuentes</h2>
          <Preguntas preguntas={preguntas} />
          <p className="mt-6 text-suave">
            ¿No sabés qué precio poner?{" "}
            <Link href={`/cuanto-cobrar/${r.slug}`} className="font-semibold text-marca-700 underline underline-offset-2">
              Mirá cuánto cobra {r.uno}
            </Link>
            . ¿Es tu primer presupuesto?{" "}
            <Link href="/como-hacer-un-presupuesto" className="font-semibold text-marca-700 underline underline-offset-2">
              Leé la guía completa para hacer un presupuesto
            </Link>
            .
          </p>
        </section>

        <nav aria-labelledby="otros-modelos" className="mt-12">
          <h2 id="otros-modelos" className="text-lg font-bold">Modelos para otros rubros</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {otros.map((x) => (
              <li key={x.slug}>
                <Link href={`/modelo-de-presupuesto/${x.slug}`} className="inline-flex min-h-11 items-center rounded-full border-2 border-slate-200 px-4 text-sm font-medium hover:border-marca-200">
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
