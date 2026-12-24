import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import capturaAgenda from "@/assets/capturas/agenda.webp";
import capturaCobros from "@/assets/capturas/cobros.webp";
import capturaPrecios from "@/assets/capturas/precios.webp";
import capturaPresupuesto from "@/assets/capturas/presupuesto.webp";
import { MarcoPublico, Preguntas } from "@/components/publico";
import { Icono, type NombreIcono } from "@/components/ui";
import { APP_LD, faqLd, jsonLd, PREGUNTAS, REDES, RUBROS, SITIO } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Laburo App: presupuestos por WhatsApp, agenda y cobros gratis" },
  description:
    "Laburo es la app gratis para independientes y oficios de Argentina: hacé presupuestos y mandalos por WhatsApp, ordená tu agenda y sabé quién te debe. Sin tarjeta y sin bajar nada.",
  alternates: { canonical: "/" },
};

const BENEFICIOS: { icono: NombreIcono; titulo: string; texto: string }[] = [
  {
    icono: "whatsapp",
    titulo: "Presupuestos por WhatsApp",
    texto: "Armalo en un minuto y mandalo. Tu cliente lo ve prolijo y lo acepta con un toque, sin bajar nada.",
  },
  {
    icono: "agenda",
    titulo: "Tu agenda, ordenada",
    texto: "Mirá qué trabajos tenés hoy, a qué hora y dónde. Con un toque avisás que estás en camino.",
  },
  {
    icono: "cobro",
    titulo: "Sabé quién te debe",
    texto: "Anotá señas y pagos en efectivo, transferencia o Mercado Pago. El cliente recibe tu alias para pagarte.",
  },
  {
    icono: "subir",
    titulo: "Precios al día",
    texto: "¿Subió todo? Aumentá tu lista de precios completa con un porcentaje, en un solo paso.",
  },
];

/** Pantallas reales de la app, con una cuenta de ejemplo. */
const PANTALLAS: { imagen: StaticImageData; titulo: string; alt: string }[] = [
  { imagen: capturaAgenda, titulo: "Qué trabajos tenés hoy", alt: "Agenda de Laburo con dos trabajos del día, con hora, cliente y dirección" },
  { imagen: capturaCobros, titulo: "Quién te debe y cuánto", alt: "Cobros en Laburo: total que te deben, un cobro atrasado y un pago parcial" },
  { imagen: capturaPrecios, titulo: "Todos tus precios, al día", alt: "Lista de precios en Laburo con la opción de aumentar todos los precios un porcentaje" },
];

const MARCO_CELULAR = "overflow-hidden rounded-[2rem] border-[6px] border-slate-300 bg-white shadow-lg";

export default function Portada() {
  return (
    <MarcoPublico>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", name: "Laburo", url: SITIO, logo: `${SITIO}/icono-512.png`, sameAs: REDES.map((r) => r.url) },
            { "@type": "WebSite", name: "Laburo", url: SITIO, inLanguage: "es-AR" },
            APP_LD,
            faqLd(PREGUNTAS),
          ],
        })}
      />
        <section className="mx-auto max-w-5xl px-5 pt-8 pb-14 sm:pt-16 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-2xl">
            <p className="mb-3 inline-block rounded-full bg-marca-100 px-3 py-1 text-sm font-semibold text-marca-900">
              Para independientes y pequeños negocios
            </p>
            <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              Hacé presupuestos, agendá y cobrá tus trabajos desde el celular.
            </h1>
            <p className="mt-4 text-xl text-suave">
              Laburo es la app gratis para mandar presupuestos por WhatsApp, ordenar tu agenda y saber quién te debe. Si le pasás presupuestos a tus clientes, es para vos, sin importar a qué te dediques. Sin planillas, sin papelitos y sin complicarte.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/registrarse" className="btn btn-primario text-lg">Crear mi cuenta gratis</Link>
              <Link href="/ingresar" className="btn btn-secundario text-lg">Ya tengo cuenta</Link>
            </div>
            <p className="mt-3 text-suave">Sin tarjeta y sin letra chica.</p>
          </div>
          <div className={`mx-auto mt-10 w-64 shrink-0 lg:mx-0 lg:mt-0 lg:w-72 ${MARCO_CELULAR}`}>
            <Image
              src={capturaPresupuesto}
              alt="Presupuesto hecho en Laburo, con el detalle, el total y el botón para enviarlo por WhatsApp"
              sizes="288px"
              loading="eager"
              className="h-auto w-full"
            />
          </div>
        </section>

        <section className="bg-fondo">
          <div className="mx-auto max-w-5xl px-5 py-14">
            <h2 className="text-2xl font-bold sm:text-3xl">Todo lo que necesitás, y nada más</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {BENEFICIOS.map((b) => (
                <li key={b.titulo} className="tarjeta flex gap-4 p-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-marca-100 text-marca-700">
                    <Icono n={b.icono} />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">{b.titulo}</h3>
                    <p className="mt-1 text-suave">{b.texto}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-5xl py-14">
          <div className="px-5">
            <h2 className="text-2xl font-bold sm:text-3xl">Mirá cómo es por dentro</h2>
            <p className="mt-2 text-suave">Pantallas de la app, con datos de ejemplo.</p>
          </div>
          <ul tabIndex={0} aria-label="Pantallas de Laburo" className="mt-6 flex snap-x gap-5 overflow-x-auto px-5 pb-4 sm:grid sm:grid-cols-3 sm:gap-8">
            {PANTALLAS.map((p) => (
              <li key={p.titulo} className="w-60 shrink-0 snap-center sm:mx-auto sm:w-full sm:max-w-64">
                <p className="mb-3 text-center font-bold">{p.titulo}</p>
                <div className={MARCO_CELULAR}>
                  <Image src={p.imagen} alt={p.alt} sizes="256px" className="h-auto w-full" />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-fondo">
          <div className="mx-auto max-w-5xl px-5 py-14">
          <h2 className="text-2xl font-bold sm:text-3xl">Así de simple</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              ["Hacé el presupuesto", "Elegís el cliente, cargás qué incluye y el total se calcula solo."],
              ["Mandalo por WhatsApp", "El cliente lo abre desde su celular y lo acepta."],
              ["Hacé el trabajo y cobrá", "Lo agendás, lo terminás y anotás el pago. Listo."],
            ].map(([titulo, texto], i) => (
              <li key={titulo} className="tarjeta p-5">
                <span className="grid size-10 place-items-center rounded-full bg-marca-600 text-lg font-bold text-white">{i + 1}</span>
                <h3 className="mt-3 text-lg font-bold">{titulo}</h3>
                <p className="mt-1 text-suave">{texto}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <Link href="/registrarse" className="btn btn-primario w-full text-lg sm:w-auto">Empezar ahora</Link>
          </div>
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-5xl px-5 py-14">
            <h2 className="text-2xl font-bold sm:text-3xl">Para cualquier rubro que trabaje con presupuestos</h2>
            <p className="mt-2 text-suave">Oficios, profesionales independientes, freelancers y pequeños negocios. Mirá cómo lo usan:</p>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {RUBROS.map((r) => (
                <li key={r.slug}>
                  <Link href={`/para/${r.slug}`} className="tarjeta flex min-h-14 items-center justify-between gap-2 p-4 font-semibold transition hover:border-marca-200">
                    {r.plural.charAt(0).toUpperCase() + r.plural.slice(1)}
                    <Icono n="derecha" className="size-5 shrink-0 text-marca-700" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6">
              ¿No sabés cuánto cobrar?{" "}
              <Link href="/cuanto-cobrar" className="font-semibold text-marca-700 underline underline-offset-2">
                Usá la calculadora de precio por hora
              </Link>
              .
            </p>
            <p className="mt-3">
              ¿Es tu primer presupuesto?{" "}
              <Link href="/como-hacer-un-presupuesto" className="font-semibold text-marca-700 underline underline-offset-2">
                Mirá cómo hacer un presupuesto, con un modelo listo para usar
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="bg-fondo">
          <div className="mx-auto max-w-3xl px-5 py-14">
          <h2 className="text-2xl font-bold sm:text-3xl">Preguntas frecuentes</h2>
          <Preguntas preguntas={PREGUNTAS} />
          <div className="mt-10 text-center">
            <Link href="/registrarse" className="btn btn-primario w-full text-lg sm:w-auto">Crear mi cuenta gratis</Link>
          </div>
          </div>
        </section>

    </MarcoPublico>
  );
}
