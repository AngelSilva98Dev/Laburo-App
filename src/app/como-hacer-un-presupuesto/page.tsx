import type { Metadata } from "next";
import Link from "next/link";
import { MarcoPublico, Preguntas } from "@/components/publico";
import { faqLd, jsonLd, OG_IMAGEN, SITIO } from "@/lib/seo";

const TITULO = "Cómo hacer un presupuesto: qué tiene que tener y modelo para copiar";
const DESCRIPCION =
  "Guía paso a paso para hacer un presupuesto de trabajo: qué datos poner, cómo detallar los ítems, la validez, la seña y la forma de pago. Con un modelo listo para copiar.";

export const metadata: Metadata = {
  title: { absolute: `${TITULO} | Laburo` },
  description: DESCRIPCION,
  alternates: { canonical: "/como-hacer-un-presupuesto" },
  openGraph: { title: TITULO, description: DESCRIPCION, url: "/como-hacer-un-presupuesto", type: "article", images: [OG_IMAGEN] },
};

const PARTES: [string, string][] = [
  ["Tus datos", "Tu nombre o el de tu negocio, tu celular y, si sos monotributista, tu CUIT. Así el cliente sabe a quién le está comprando y cómo contactarte."],
  ["Los datos del cliente", "Nombre y, si el trabajo es en un lugar, la dirección. Ayuda a no confundir presupuestos parecidos."],
  ["Número y fecha", "Numerar los presupuestos (Nº 1, Nº 2…) te ordena y te permite encontrarlos rápido cuando el cliente te escribe."],
  ["Qué incluye, ítem por ítem", "Separá materiales, mano de obra y extras. Un presupuesto detallado genera más confianza que un número solo, y evita discusiones después."],
  ["El total", "Si hay descuento o IVA, mostralo aparte. Revisá bien las cuentas: un error en el total es lo primero que el cliente nota."],
  ["Hasta cuándo vale", "Con precios que cambian seguido, poné la validez: por ejemplo, 10 o 15 días. Pasado ese plazo podés actualizarlo."],
  ["Condiciones y forma de pago", "Si pedís seña, cuánto (por ejemplo, 30% para reservar la fecha), cómo te pueden pagar (efectivo, transferencia, Mercado Pago) y si el trabajo tiene garantía."],
];

const MODELO = `PRESUPUESTO Nº 12
Fecha: 05/12/2026 · Válido por 10 días

De: Juan Pérez Instalaciones · Tel. 11 5555 1234 · CUIT 20-12345678-9
Para: Laura Gómez · Av. Siempre Viva 742, CABA

Trabajo: Arreglo de pérdida en el baño

1 × Cambio de flexibles → $ 00.000
3 × Cañería termofusión (metro) → $ 00.000
1 × Grifería de lavatorio → $ 00.000
1 × Mano de obra → $ 00.000

TOTAL: $ 000.000

Seña del 30% para reservar la fecha. Pago por transferencia al alias juan.perez.inst.
Garantía de 6 meses sobre el trabajo realizado.`;

const PREGUNTAS = [
  {
    p: "¿Qué tiene que tener un presupuesto?",
    r: "Tus datos y los del cliente, número y fecha, el detalle de lo que incluye ítem por ítem, el total, hasta cuándo vale y las condiciones de pago (seña, medios de pago y garantía).",
  },
  {
    p: "¿Un presupuesto es lo mismo que una factura?",
    r: "No. El presupuesto es la propuesta de lo que vas a hacer y cuánto sale, antes de empezar. La factura se emite cuando cobrás, y en Argentina se hace desde ARCA (ex AFIP).",
  },
  {
    p: "¿Cuántos días de validez le pongo?",
    r: "Lo más común es entre 5 y 15 días. Con precios que cambian seguido, conviene un plazo corto y actualizarlo si el cliente tarda en decidirse.",
  },
  {
    p: "¿Cómo mando un presupuesto por WhatsApp?",
    r: "Podés mandar un PDF o una foto, pero queda más prolijo un link: con Laburo armás el presupuesto, lo mandás por WhatsApp con un toque y el cliente lo abre y lo acepta desde su celular.",
  },
  {
    p: "¿Qué hago si el cliente no responde el presupuesto?",
    r: "Escribile a los pocos días con buena onda, preguntando si lo pudo ver y si quiere ajustar algo. Laburo te avisa cuando pasan 3 días sin respuesta y te deja el mensaje listo.",
  },
];

/** Guía pública para buscadores: "cómo hacer un presupuesto". */
export default function ComoHacerUnPresupuesto() {
  return (
    <MarcoPublico>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: TITULO,
              description: DESCRIPCION,
              inLanguage: "es-AR",
              mainEntityOfPage: `${SITIO}/como-hacer-un-presupuesto`,
              datePublished: "2026-12-05",
              dateModified: "2026-12-05",
              author: { "@type": "Organization", name: "Laburo", url: SITIO },
              publisher: { "@type": "Organization", name: "Laburo", logo: { "@type": "ImageObject", url: `${SITIO}/icono-512.png` } },
            },
            faqLd(PREGUNTAS),
          ],
        })}
      />

      <article className="mx-auto max-w-3xl px-5 pt-8 pb-16 sm:pt-14">
        <p className="mb-3 inline-block rounded-full bg-marca-100 px-3 py-1 text-sm font-semibold text-marca-900">Guía</p>
        <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl">Cómo hacer un presupuesto</h1>
        <p className="mt-4 text-xl text-suave">
          Un buen presupuesto te ayuda a cerrar más trabajos: el cliente entiende qué paga, confía más en vos y no hay
          sorpresas al final. Acá tenés qué tiene que tener, un modelo para copiar y los errores más comunes.
        </p>

        <h2 className="mt-12 text-2xl font-bold sm:text-3xl">Qué tiene que tener un presupuesto</h2>
        <ol className="mt-6 space-y-4">
          {PARTES.map(([titulo, texto], i) => (
            <li key={titulo} className="tarjeta flex gap-4 p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-marca-600 text-lg font-bold text-white">{i + 1}</span>
              <div>
                <h3 className="text-lg font-bold">{titulo}</h3>
                <p className="mt-1 text-suave">{texto}</p>
              </div>
            </li>
          ))}
        </ol>

        <h2 className="mt-12 text-2xl font-bold sm:text-3xl">Modelo de presupuesto para copiar</h2>
        <p className="mt-2 text-suave">Cambiá los datos y los precios por los tuyos:</p>
        <pre className="tarjeta mt-4 overflow-x-auto p-5 font-mono text-sm leading-relaxed whitespace-pre-wrap">{MODELO}</pre>
        <p className="mt-3 text-suave">
          ¿Querés uno para tu rubro, listo para imprimir?{" "}
          <Link href="/modelo-de-presupuesto" className="font-semibold text-marca-700 underline underline-offset-2">Mirá los modelos de presupuesto por rubro</Link>.
        </p>

        <h2 className="mt-12 text-2xl font-bold sm:text-3xl">Errores comunes</h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 text-lg">
          <li>Mandar solo un número, sin detallar qué incluye.</li>
          <li>No poner hasta cuándo vale, y tener que sostener un precio viejo.</li>
          <li>Olvidarse de la seña o de cómo te van a pagar.</li>
          <li>Mandar una foto de un papel escrito a mano: se pierde y da mala imagen.</li>
          <li>No volver a escribirle al cliente si no respondió.</li>
        </ul>

        <section className="mt-12 rounded-2xl bg-destacado p-6 text-white">
          <h2 className="text-2xl font-bold">Hacelo en un minuto con Laburo</h2>
          <p className="mt-2 text-white/85">
            Cargás el cliente y lo que incluye, el total se calcula solo y lo mandás por WhatsApp. Tu cliente lo acepta
            desde el celular y a vos te llega el aviso. Gratis.
          </p>
          <Link href="/registrarse" className="btn mt-5 w-full bg-white text-lg text-marca-900 sm:w-auto">Hacer mi presupuesto gratis</Link>
        </section>

        <h2 className="mt-12 text-2xl font-bold sm:text-3xl">Preguntas frecuentes</h2>
        <Preguntas preguntas={PREGUNTAS} />
      </article>
    </MarcoPublico>
  );
}
