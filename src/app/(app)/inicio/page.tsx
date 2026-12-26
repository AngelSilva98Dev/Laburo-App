import type { Metadata } from "next";
import Link from "next/link";
import { ActivarAvisos } from "@/components/activar-avisos";
import { SaludoFiestas } from "@/components/fiestas";
import { BotonAccion } from "@/components/formulario";
import { ElegirOficio } from "@/components/oficios";
import { FilaTrabajo } from "@/components/trabajos";
import { Icono, TituloSeccion, type NombreIcono } from "@/components/ui";
import { abrirAviso, crearPresupuestoEjemplo, marcarAvisosVistos } from "@/lib/acciones";
import { requerirSesion } from "@/lib/auth";
import { avisosSinLeer, clavesPush } from "@/lib/avisos";
import { cobrosAtrasados, presupuestosSinRespuesta, primerosPasos, resumen, trabajosEntre } from "@/lib/datos";
import { dinero, fechaLarga, hoyISO, sumarDias } from "@/lib/formato";
import { cobradoPorMes, nombreMes, sumarMeses } from "@/lib/numeros";

export const metadata: Metadata = { title: "Inicio" };

const ATAJOS: { href: string; texto: string; icono: NombreIcono }[] = [
  { href: "/presupuestos/nuevo", texto: "Hacer un presupuesto", icono: "presupuesto" },
  { href: "/trabajos/nuevo", texto: "Agendar un trabajo", icono: "agenda" },
  { href: "/cobros/nuevo", texto: "Anotar un cobro", icono: "cobro" },
  { href: "/clientes/nuevo", texto: "Agregar un cliente", icono: "clientes" },
];

/** Las demás quedan en un desplegable, así lo que cobró se ve sin bajar. */
const AVISOS_A_LA_VISTA = 2;

export default async function Inicio() {
  const { usuario, negocio } = await requerirSesion();
  const hoy = hoyISO();
  const mes = hoy.slice(0, 7);
  const [r, proximos, avisos, claves, atrasados, porMes, sinRespuesta, pasos] = await Promise.all([
    resumen(negocio.id),
    trabajosEntre(negocio.id, hoy, sumarDias(hoy, 1)),
    avisosSinLeer(negocio.id),
    clavesPush(),
    cobrosAtrasados(negocio.id, hoy),
    cobradoPorMes(negocio.id, sumarMeses(mes, -1)),
    presupuestosSinRespuesta(negocio.id, hoy),
    primerosPasos(negocio.id),
  ]);
  const enPesos = (m: string) => porMes.find((f) => f.mes === m && f.moneda === "ARS")?.total ?? 0;
  const cobradoMes = enPesos(mes);
  const mesAnterior = enPesos(sumarMeses(mes, -1));
  const sinRecordarHoy = atrasados.filter((d) => d.ultimo_recordatorio !== hoy);
  const paraInsistir = sinRespuesta.filter((d) => d.ultimo_recordatorio !== hoy);
  const deHoy = proximos.filter((t) => t.fecha === hoy && t.estado !== "cancelado");
  const deManiana = proximos.filter((t) => t.fecha !== hoy && t.estado !== "cancelado");
  const pesos = r.porCobrar.find((p) => p.moneda === "ARS");
  const dolares = r.porCobrar.find((p) => p.moneda === "USD");
  // Primeros pasos: se muestran hasta que la persona hizo un presupuesto, lo mandó y cargó cómo cobrar.
  const PASOS = [
    {
      hecho: pasos.presupuestos > 0,
      titulo: "Hacé tu primer presupuesto",
      texto: "Ahí mismo cargás al cliente y los precios. Tarda un minuto.",
    },
    {
      hecho: pasos.enviados > 0,
      titulo: "Mandáselo por WhatsApp",
      texto: "Tu cliente lo abre sin instalar nada y lo acepta con un toque.",
    },
    {
      hecho: !!negocio.telefono && !!negocio.alias,
      titulo: "Cargá tu celular y tu alias",
      texto: "Así tus clientes te pueden escribir y pagarte por transferencia.",
    },
  ];
  const hechos = PASOS.filter((p) => p.hecho).length;
  const actual = PASOS.findIndex((p) => !p.hecho);

  const filaAviso = (a: (typeof avisos)[number]) => (
    <li key={a.id}>
      <form action={abrirAviso}>
        <input type="hidden" name="id" value={a.id} />
        <button type="submit" className="fila w-full cursor-pointer text-left">
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-full ${
              a.tipo === "rechazado"
                ? "bg-red-100 text-red-800"
                : a.tipo === "seguimiento"
                  ? "bg-amber-100 text-amber-900"
                  : "bg-emerald-100 text-emerald-900"
            }`}
            aria-hidden="true"
          >
            <Icono n={a.tipo === "pago" ? "cobro" : a.tipo === "rechazado" || a.tipo === "seguimiento" ? "presupuesto" : "check"} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{a.titulo.replace(/^\P{L}+/u, "")}</span>
            <span className="block text-sm text-suave">{a.texto}</span>
          </span>
          <Icono n="derecha" className="size-5 text-slate-400" />
        </button>
      </form>
    </li>
  );

  const atajos = (lista: typeof ATAJOS) => (
    <ul className="grid grid-cols-2 gap-3">
      {lista.map((a) => (
        <li key={a.href}>
          <Link href={a.href} className="tarjeta flex h-full min-h-24 flex-col items-start gap-2 font-semibold transition hover:border-marca-200 active:scale-[0.98]">
            <span className="grid size-10 place-items-center rounded-xl bg-marca-100 text-marca-700"><Icono n={a.icono} /></span>
            {a.texto}
          </Link>
        </li>
      ))}
    </ul>
  );

  // Cuenta recién creada: una sola cosa para hacer, sin números en cero.
  if (pasos.nuevo && avisos.length === 0) {
    return (
      <>
        <header className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Hola, {usuario.nombre.split(" ")[0]}</h1>
          <p className="mt-1 text-suave">Ya tenés tu cuenta. Hagamos algo útil en un minuto.</p>
        </header>

        <section aria-labelledby="primer-presupuesto" className="rounded-2xl border-2 border-marca-200 bg-marca-50 p-4 sm:p-6">
          <h2 id="primer-presupuesto" className="text-xl font-bold sm:text-2xl">Hacé tu primer presupuesto</h2>
          <p className="mt-1 mb-4">
            Elegí tu oficio y te damos un modelo armado. Ponés el cliente y tus precios, y se lo mandás por WhatsApp.
          </p>
          <ElegirOficio />
          <div className="mt-3 flex flex-col gap-2 border-t border-marca-200 pt-4 sm:flex-row">
            <Link href="/presupuestos/nuevo?modelo=ninguno" className="btn btn-secundario">
              <Icono n="mas" /> Empezar en blanco
            </Link>
            <form action={crearPresupuestoEjemplo}>
              <BotonAccion className="btn btn-secundario w-full">
                <Icono n="ojo" /> Ver uno de ejemplo
              </BotonAccion>
            </form>
          </div>
        </section>

        <TituloSeccion>También podés</TituloSeccion>
        {atajos(ATAJOS.slice(1))}
      </>
    );
  }

  return (
    <>
      <header className="mb-5">
        <p className="text-suave first-letter:uppercase">{fechaLarga(hoy)}</p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Hola, {usuario.nombre.split(" ")[0]}</h1>
      </header>

      {/* Novedades de los clientes: lo primero que se ve. */}
      {avisos.length > 0 && (
        <section aria-labelledby="novedades" className="mb-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 id="novedades" className="flex items-center gap-2 text-lg font-bold">
              <Icono n="campana" className="size-5 text-marca-600" /> Novedades
            </h2>
            <form action={marcarAvisosVistos}>
              <BotonAccion className="min-h-11 cursor-pointer px-2 text-sm font-semibold text-marca-700 underline underline-offset-2">
                Marcar todo como visto
              </BotonAccion>
            </form>
          </div>
          <ul className="lista">{avisos.slice(0, AVISOS_A_LA_VISTA).map(filaAviso)}</ul>
          {avisos.length > AVISOS_A_LA_VISTA && (
            <details className="desplegable mt-1">
              <summary className="px-1">
                {avisos.length === AVISOS_A_LA_VISTA + 1 ? "Ver 1 novedad más" : `Ver ${avisos.length - AVISOS_A_LA_VISTA} novedades más`}
              </summary>
              <ul className="lista">{avisos.slice(AVISOS_A_LA_VISTA).map(filaAviso)}</ul>
            </details>
          )}
        </section>
      )}

      {/* Un solo protagonista: lo que ya ganó. Lo que falta cobrar y responder va más chico, abajo. */}
      {cobradoMes > 0 && (
        <Link href="/numeros" className="mb-3 block rounded-2xl bg-cobrado p-5 text-white transition active:scale-[0.99]">
          <span className="block text-white/85">Este mes cobraste</span>
          <span className="block text-4xl font-bold tracking-tight break-words sm:text-5xl">{dinero(cobradoMes)}</span>
          {mesAnterior > 0 && cobradoMes > mesAnterior && (
            <span className="mt-1 block font-semibold">Ya superaste lo que cobraste en {nombreMes(sumarMeses(mes, -1)).split(" ")[0].toLowerCase()}</span>
          )}
          <span className="mt-3 flex items-center gap-1 text-sm font-semibold">
            Ver cuánto gané <Icono n="derecha" className="size-4" />
          </span>
        </Link>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/cobros" className="tarjeta block transition hover:border-marca-200">
          <p className="text-sm font-medium text-suave">Te deben</p>
          <p className="mt-1 text-xl font-bold tracking-tight break-words">{dinero(pesos?.saldo ?? 0)}</p>
          {dolares && <p className="font-semibold">+ {dinero(dolares.saldo, "USD")}</p>}
          <p className="mt-1 text-sm font-semibold text-marca-700">Ver cobros</p>
        </Link>
        <Link href="/presupuestos" className="tarjeta block transition hover:border-marca-200">
          <p className="text-sm font-medium text-suave">Esperan respuesta</p>
          <p className="mt-1 text-xl font-bold tracking-tight">{r.presupuestosEsperando}</p>
          <p className="mt-1 text-sm font-semibold text-marca-700">Ver presupuestos</p>
        </Link>
      </div>
      {cobradoMes === 0 && (
        <Link href="/numeros" className="tarjeta mt-3 flex items-center gap-3 transition hover:border-marca-200">
          <span className="flex-1 text-suave">Todavía no anotaste cobros este mes.</span>
          <span className="text-sm font-semibold text-marca-700">Cuánto gané</span>
          <Icono n="derecha" className="size-5 text-marca-700" />
        </Link>
      )}

      {sinRecordarHoy.length > 0 && (
        <Link
          href="/cobros/atrasados"
          className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-red-200 bg-red-50 p-4 text-red-900"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-red-100">
            <Icono n="cobro" />
          </span>
          <span className="flex-1">
            <strong className="block">
              {sinRecordarHoy.length === 1 ? "1 cliente se atrasó con el pago" : `${sinRecordarHoy.length} clientes se atrasaron con el pago`}
            </strong>
            <span className="text-sm">Recordales por WhatsApp con un toque.</span>
          </span>
          <Icono n="derecha" className="size-5" />
        </Link>
      )}

      {paraInsistir.length > 0 && (
        <Link
          href="/presupuestos/sin-respuesta"
          className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-amber-950"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-100">
            <Icono n="presupuesto" />
          </span>
          <span className="flex-1">
            <strong className="block">
              {paraInsistir.length === 1
                ? `${paraInsistir[0].cliente_nombre.split(" ")[0]} no respondió tu presupuesto`
                : `${paraInsistir.length} clientes no respondieron tu presupuesto`}
            </strong>
            <span className="text-sm">
              Pasaron unos días. {paraInsistir.length === 1 ? "Escribile" : "Escribiles"} por WhatsApp con un toque.
            </span>
          </span>
          <Icono n="derecha" className="size-5" />
        </Link>
      )}

      <ActivarAvisos clavePublica={claves.publica} variante="banner" />

      <div className="mt-4">
        <SaludoFiestas hoy={hoy} />
      </div>

      {actual >= 0 && (
        <section aria-labelledby="primeros-pasos" className="mt-4 rounded-2xl border-2 border-marca-200 bg-marca-50 p-5">
          <h2 id="primeros-pasos" className="text-lg font-bold">
            {hechos === 0 ? "¡Bienvenido! Empecemos en 3 pasos" : "Tus primeros pasos"}
          </h2>
          <p className="mt-1 text-sm text-suave">{hechos} de {PASOS.length} listos</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-marca-100" aria-hidden="true">
            <div className="h-full rounded-full bg-marca-600" style={{ width: `${(hechos / PASOS.length) * 100}%` }} />
          </div>
          <ol className="mt-4 space-y-3">
            {PASOS.map((p, i) => (
              <li key={p.titulo} className="flex gap-3">
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-full font-bold ${
                    p.hecho ? "bg-emerald-600 text-white" : i === actual ? "bg-marca-600 text-white" : "bg-white text-suave"
                  }`}
                  aria-hidden="true"
                >
                  {p.hecho ? <Icono n="check" className="size-5" /> : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`font-semibold ${p.hecho ? "text-suave line-through" : ""}`}>
                    {p.titulo}
                    {p.hecho && <span className="sr-only"> (listo)</span>}
                  </p>
                  {i === actual && (
                    <>
                      <p className="text-sm text-suave">{p.texto}</p>
                      {i === 0 && (
                        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                          <Link href="/presupuestos/nuevo" className="btn btn-primario">
                            <Icono n="mas" /> Hacer mi primer presupuesto
                          </Link>
                          <form action={crearPresupuestoEjemplo}>
                            <BotonAccion className="btn btn-secundario w-full">
                              <Icono n="ojo" /> Ver uno de ejemplo
                            </BotonAccion>
                          </form>
                        </div>
                      )}
                      {i === 1 && (
                        <Link href="/presupuestos" className="btn btn-primario mt-3 w-full sm:w-auto">
                          <Icono n="whatsapp" /> Elegir el presupuesto y mandarlo
                        </Link>
                      )}
                      {i === 2 && (
                        <Link href="/negocio" className="btn btn-primario mt-3 w-full sm:w-auto">
                          <Icono n="negocio" /> Cargar mis datos
                        </Link>
                      )}
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <TituloSeccion>Trabajos de hoy</TituloSeccion>
      {deHoy.length ? (
        <ul className="lista">{deHoy.map((t) => <FilaTrabajo key={t.id} t={t} hoy={hoy} />)}</ul>
      ) : (
        <div className="tarjeta flex flex-wrap items-center justify-between gap-3">
          <p className="text-suave">No tenés trabajos agendados para hoy.</p>
          <Link href="/trabajos/nuevo" className="btn btn-secundario btn-chico">Agendar uno</Link>
        </div>
      )}

      {deManiana.length > 0 && (
        <>
          <TituloSeccion>Mañana</TituloSeccion>
          <ul className="lista">{deManiana.map((t) => <FilaTrabajo key={t.id} t={t} hoy={hoy} />)}</ul>
        </>
      )}

      <TituloSeccion>¿Qué querés hacer?</TituloSeccion>
      {atajos(ATAJOS)}
    </>
  );
}
