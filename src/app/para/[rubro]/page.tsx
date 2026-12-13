import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarcoPublico, Preguntas } from "@/components/publico";
import { Icono, type NombreIcono } from "@/components/ui";
import { APP_LD, faqLd, jsonLd, OG_IMAGEN, RUBROS, SITIO } from "@/lib/seo";

/** Una página por rubro: "App de presupuestos para electricistas", etc. */

export function generateStaticParams() {
  return RUBROS.map((r) => ({ rubro: r.slug }));
}

function buscar(slug: string) {
  return RUBROS.find((r) => r.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/para/[rubro]">): Promise<Metadata> {
  "use cache";
  const r = buscar((await params).rubro);
  if (!r) return {};
  const titulo = `App de presupuestos para ${r.plural}`;
  const descripcion = `Hacé presupuestos de ${r.trabajos} en un minuto y mandalos por WhatsApp. Agenda y cobros en el celular. Gratis, para ${r.plural} de Argentina.`;
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: `/para/${r.slug}` },
    openGraph: { title: `${titulo} · Laburo`, description: descripcion, url: `/para/${r.slug}`, images: [OG_IMAGEN] },
  };
}

export default async function PaginaRubro({ params }: PageProps<"/para/[rubro]">) {
  // Contenido fijo por rubro: se arma una vez y queda guardado (navegación instantánea).
  "use cache";
  const r = buscar((await params).rubro);
  if (!r) notFound();
  const Plural = r.plural.charAt(0).toUpperCase() + r.plural.slice(1);

  const preguntas = [
    {
      p: `¿Cómo hace ${r.uno} un presupuesto con Laburo?`,
      r: `Elegís el cliente, cargás lo que incluye el trabajo (por ejemplo: ${r.items.slice(0, 2).join(" y ").toLowerCase()}) y el total se calcula solo. Después lo mandás por WhatsApp con un toque.`,
    },
    {
      p: "¿Mi cliente tiene que bajar algo?",
      r: "No. Le llega un link por WhatsApp, ve el presupuesto con tus datos y lo acepta desde su celular. A vos te llega el aviso al instante.",
    },
    {
      p: "¿Cuánto cuesta?",
      r: "Nada. Laburo es gratis, sin prueba que se vence y sin tarjeta.",
    },
    {
      p: "¿Puedo guardar mis precios?",
      r: "Sí. Cargás tu lista de precios una vez y la usás en cada presupuesto. Si aumenta todo, actualizás la lista entera con un porcentaje.",
    },
  ];

  return (
    <MarcoPublico>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            APP_LD,
            faqLd(preguntas),
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Laburo", item: SITIO },
                { "@type": "ListItem", position: 2, name: Plural, item: `${SITIO}/para/${r.slug}` },
              ],
            },
          ],
        })}
      />

      <section className="mx-auto max-w-5xl px-5 pt-8 pb-14 sm:pt-16">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="mb-3 inline-block rounded-full bg-marca-100 px-3 py-1 text-sm font-semibold text-marca-900">
              Gratis · Para {r.plural}
            </p>
            <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              App de presupuestos para {r.plural}
            </h1>
            <p className="mt-4 text-xl text-suave">
              Si hacés {r.trabajos}, con Laburo armás el presupuesto en un minuto, lo mandás por WhatsApp y tu cliente lo
              acepta con un toque. Además tenés tu agenda y sabés quién te debe.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/registrarse" className="btn btn-primario text-lg">Crear mi cuenta gratis</Link>
              <Link href="/" className="btn btn-secundario text-lg">Conocer Laburo</Link>
            </div>
            <p className="mt-3 text-suave">Sin tarjeta y sin bajar nada.</p>
          </div>

          {/* Presupuesto de muestra */}
          <figure className="tarjeta p-6" aria-label={`Ejemplo de presupuesto de ${r.uno}`}>
            <p className="text-sm font-semibold text-suave">Ejemplo de presupuesto</p>
            <p className="mt-1 text-xl font-bold">{r.ejemplo}</p>
            <ul className="mt-4 divide-y divide-slate-200">
              {r.items.map((it) => (
                <li key={it} className="flex items-center gap-3 py-2.5">
                  <Icono n="check" className="size-5 shrink-0 text-marca-700" />
                  {it}
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-xl bg-marca-50 p-3 font-semibold text-marca-900">El total se calcula solo.</p>
            <figcaption className="mt-4 flex items-center gap-2 text-sm text-suave">
              <Icono n="whatsapp" className="size-5" /> Se manda por WhatsApp y el cliente lo acepta desde el link.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="bg-fondo">
        <div className="mx-auto max-w-5xl px-5 py-14">
          <h2 className="text-2xl font-bold sm:text-3xl">Todo lo que necesita {r.uno}, en el celular</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              ["presupuesto", "Presupuestos prolijos", "Con tu nombre, tus datos, cada ítem y el total. Tu cliente lo puede guardar como PDF."],
              ["agenda", "Agenda de trabajos", "Qué tenés hoy, a qué hora y dónde. Con un toque le avisás al cliente que vas en camino."],
              ["cobro", "Cobros y señas", "Anotás señas y pagos en partes. Tu cliente ve tu alias para pagarte y te avisa cuando pagó."],
              ["campana", "Avisos al instante", "Te enterás cuando un cliente acepta, y si no responde en 3 días te recordamos escribirle."],
            ].map(([icono, titulo, texto]) => (
              <li key={titulo} className="tarjeta flex gap-4 p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-marca-100 text-marca-700">
                  <Icono n={icono as NombreIcono} />
                </span>
                <div>
                  <h3 className="text-lg font-bold">{titulo}</h3>
                  <p className="mt-1 text-suave">{texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-14">
        <h2 className="text-2xl font-bold sm:text-3xl">Preguntas de {r.plural}</h2>
        <Preguntas preguntas={preguntas} />
        <p className="mt-8 text-suave">
          ¿Querés saber qué poner en un presupuesto?{" "}
          <Link href="/como-hacer-un-presupuesto" className="font-semibold text-marca-700 underline underline-offset-2">
            Leé la guía para hacer un presupuesto
          </Link>{" "}
          o bajate el{" "}
          <Link href={`/modelo-de-presupuesto/${r.slug}`} className="font-semibold text-marca-700 underline underline-offset-2">
            modelo de presupuesto para {r.plural}
          </Link>
          . ¿Dudas con el precio? Mirá{" "}
          <Link href={`/cuanto-cobrar/${r.slug}`} className="font-semibold text-marca-700 underline underline-offset-2">
            cuánto cobra {r.uno}
          </Link>
          .
        </p>
        <div className="mt-10 text-center">
          <Link href="/registrarse" className="btn btn-primario w-full text-lg sm:w-auto">Empezar gratis</Link>
        </div>
      </section>
    </MarcoPublico>
  );
}
