import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Encabezado, TituloSeccion } from "@/components/ui";
import { camino, esAdmin, type Cuenta, registrosPorDia, registrosPorEntrada, registrosPorOrigen, totales, ultimasCuentas } from "@/lib/admin";
import { requerirSesion } from "@/lib/auth";
import { nombreOrigen } from "@/lib/origen";
import { diaDelMes, diaSemanaCorto, hoyISO, sumarDias, ZONA } from "@/lib/formato";

export const metadata: Metadata = { title: "Panel", robots: { index: false, follow: false } };

const DIAS_GRAFICO = 14;

/** "2026-12-05 14:30:00" (UTC) → "hace 3 días", "hoy 11:30", etc. */
function cuando(utc: string) {
  if (!utc) return "Nunca";
  const fecha = new Date(`${utc.replace(" ", "T")}Z`);
  if (Number.isNaN(fecha.getTime())) return "—";
  const minutos = Math.round((Date.now() - fecha.getTime()) / 60000);
  if (minutos < 60) return "Hace un rato";
  if (minutos < 24 * 60) return `Hace ${Math.round(minutos / 60)} h`;
  const dias = Math.round(minutos / (24 * 60));
  if (dias < 31) return dias === 1 ? "Ayer" : `Hace ${dias} días`;
  return fecha.toLocaleDateString("es-AR", { timeZone: ZONA, day: "numeric", month: "short", year: "numeric" });
}

function Numero({ titulo, valor, detalle }: { titulo: string; valor: number; detalle?: string }) {
  return (
    <div className="tarjeta">
      <p className="text-sm text-suave">{titulo}</p>
      <p className="text-3xl font-bold tracking-tight">{valor.toLocaleString("es-AR")}</p>
      {detalle && <p className="mt-1 text-sm text-suave">{detalle}</p>}
    </div>
  );
}

/** Un paso del camino: cuántas cuentas llegaron y qué parte del total son. */
function Paso({ titulo, valor, total, perdidos }: { titulo: string; valor: number; total: number; perdidos?: string }) {
  const pct = total > 0 ? Math.round((valor / total) * 100) : 0;
  return (
    <li>
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">{titulo}</span>
        <span className="shrink-0">
          <span className="text-xl font-bold">{valor.toLocaleString("es-AR")}</span> <span className="text-sm text-suave">{pct}%</span>
        </span>
      </p>
      <span className="mt-1 block h-3 overflow-hidden rounded-full bg-slate-100" aria-hidden>
        <span className="block h-full rounded-full bg-marca-600" style={{ width: `${pct}%` }} />
      </span>
      {perdidos && <p className="mt-1 text-sm text-suave">{perdidos}</p>}
    </li>
  );
}

/** En qué paso está cada cuenta. */
function etapa(c: Cuenta) {
  if (c.enviados > 0) return { texto: "Ya mandó presupuestos", clase: "bg-emerald-100 text-emerald-900" };
  if (c.presupuestos > 0) return { texto: "Hizo uno y no lo mandó", clase: "bg-amber-100 text-amber-900" };
  if (c.clientes > 0) return { texto: "Solo cargó clientes", clase: "bg-amber-100 text-amber-900" };
  return { texto: "No empezó", clase: "bg-slate-100 text-slate-700" };
}

export default async function Admin() {
  const { usuario } = await requerirSesion();
  if (!esAdmin(usuario.email)) notFound();

  const [t, pasos, porDia, porOrigen, porEntrada, cuentas] = await Promise.all([
    totales(),
    camino(),
    registrosPorDia(DIAS_GRAFICO),
    registrosPorOrigen(),
    registrosPorEntrada(),
    ultimasCuentas(),
  ]);
  const hoy = hoyISO();
  const dias = Array.from({ length: DIAS_GRAFICO }, (_, i) => sumarDias(hoy, i - DIAS_GRAFICO + 1));
  const cantidad = (dia: string) => porDia.find((f) => f.dia === dia)?.cantidad ?? 0;
  const maximo = Math.max(...dias.map(cantidad), 1);
  const tasa = t.aceptados + t.rechazados > 0 ? Math.round((t.aceptados / (t.aceptados + t.rechazados)) * 100) : null;

  const caidas = [
    { titulo: "cargar su primer cliente", cantidad: pasos.registrados - pasos.conCliente },
    { titulo: "hacer su primer presupuesto", cantidad: pasos.conCliente - pasos.conPresupuesto },
    { titulo: "mandar el presupuesto que hicieron", cantidad: pasos.conPresupuesto - pasos.enviaron },
  ];
  const peor = caidas.reduce((a, b) => (b.cantidad > a.cantidad ? b : a));
  const quedaron = (n: number) => (n <= 0 ? undefined : n === 1 ? "1 quedó en el paso anterior" : `${n.toLocaleString("es-AR")} quedaron en el paso anterior`);

  return (
    <>
      <Encabezado titulo="Panel de Laburo" bajada="Solo lo ves vos. No cuenta tu cuenta, las de prueba ni los presupuestos y clientes de ejemplo." />

      <TituloSeccion>Personas registradas</TituloSeccion>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Numero titulo="En total" valor={t.registrados} />
        <Numero titulo="Últimas 24 h" valor={t.nuevosHoy} />
        <Numero titulo="Últimos 7 días" valor={t.nuevos7} />
        <Numero titulo="Últimos 30 días" valor={t.nuevos30} />
      </div>

      <TituloSeccion>¿Dónde se traban?</TituloSeccion>
      <div className="tarjeta">
        {peor.cantidad > 0 && (
          <p className="mb-4 rounded-xl bg-amber-50 p-3 text-amber-950">
            Donde más gente se frena es al <strong>{peor.titulo}</strong>: {peor.cantidad.toLocaleString("es-AR")} de {pasos.registrados.toLocaleString("es-AR")}.
          </p>
        )}
        <ol className="space-y-4">
          <Paso titulo="Se registraron" valor={pasos.registrados} total={pasos.registrados} />
          <Paso titulo="Cargaron un cliente" valor={pasos.conCliente} total={pasos.registrados} perdidos={quedaron(caidas[0].cantidad)} />
          <Paso titulo="Hicieron un presupuesto" valor={pasos.conPresupuesto} total={pasos.registrados} perdidos={quedaron(caidas[1].cantidad)} />
          <Paso titulo="Lo mandaron" valor={pasos.enviaron} total={pasos.registrados} perdidos={quedaron(caidas[2].cantidad)} />
          <Paso titulo="Les aceptaron uno" valor={pasos.aceptados} total={pasos.registrados} />
        </ol>
        <p className="mt-4 border-t border-slate-200 pt-4">
          <strong>Volvieron después de la primera semana:</strong>{" "}
          {pasos.antiguos > 0
            ? `${pasos.volvieron.toLocaleString("es-AR")} de ${pasos.antiguos.toLocaleString("es-AR")} (${Math.round((pasos.volvieron / pasos.antiguos) * 100)}%)`
            : "todavía no hay cuentas con más de una semana."}
        </p>
      </div>

      <TituloSeccion>¿La usan?</TituloSeccion>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Numero titulo="Entraron hoy" valor={t.activos1} detalle="Últimas 24 h" />
        <Numero titulo="Esta semana" valor={t.activos7} detalle="Últimos 7 días" />
        <Numero titulo="Este mes" valor={t.activos30} detalle="Últimos 30 días" />
        <Numero titulo="Con avisos activados" valor={t.conAvisos} detalle="En el celular" />
      </div>

      <TituloSeccion>Lo que cargaron</TituloSeccion>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Numero titulo="Presupuestos" valor={t.presupuestos} detalle={`${t.presupuestos30.toLocaleString("es-AR")} en los últimos 30 días`} />
        <Numero
          titulo="Aceptados por el cliente"
          valor={t.aceptados}
          detalle={tasa === null ? `${t.rechazados} rechazados` : `${tasa}% de los respondidos`}
        />
        <Numero titulo="Clientes" valor={t.clientes} />
        <Numero titulo="Trabajos y cobros" valor={t.trabajos + t.cobros} detalle={`${t.trabajos} trabajos · ${t.cobros} cobros`} />
      </div>

      <TituloSeccion>Registros por día</TituloSeccion>
      <div className="tarjeta">
        <ol className="flex h-40 items-end gap-1" aria-label={`Registros de los últimos ${DIAS_GRAFICO} días`}>
          {dias.map((d) => {
            const c = cantidad(d);
            return (
              <li key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${d}: ${c}`}>
                <span className="text-xs font-semibold">{c > 0 ? c : ""}</span>
                <span
                  className={`w-full rounded-t-md ${d === hoy ? "bg-marca-600" : "bg-marca-200"}`}
                  style={{ height: `${Math.max((c / maximo) * 100, c > 0 ? 6 : 2)}%` }}
                />
                <span className="text-[11px] leading-tight text-suave">
                  {diaSemanaCorto(d)}
                  <br />
                  {diaDelMes(d)}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <TituloSeccion>De dónde vienen</TituloSeccion>
      <div className="tarjeta">
        <ul className="divide-y divide-slate-200">
          {porOrigen.map((o) => (
            <li key={o.origen} className="flex items-baseline justify-between gap-4 py-3 first:pt-0">
              <span>
                <span className="block font-semibold">{nombreOrigen(o.origen)}</span>
                <span className="text-sm text-suave">
                  {o.con_presupuesto} {o.con_presupuesto === 1 ? "hizo" : "hicieron"} un presupuesto · {o.ultimos30} en los últimos 30 días
                </span>
              </span>
              <span className="text-2xl font-bold">{o.registrados}</span>
            </li>
          ))}
        </ul>
        {porEntrada.length > 0 && (
          <>
            <p className="mt-4 font-semibold">Primera página que vieron</p>
            <ul className="mt-1 text-sm">
              {porEntrada.map((e) => (
                <li key={e.entrada} className="flex justify-between gap-4 py-1">
                  <span className="break-all">{e.entrada === "/" ? "Portada" : e.entrada}</span>
                  <span className="font-semibold">{e.registrados}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="mt-4 text-sm text-suave">“Sin dato” son las cuentas creadas antes del 25/12/2026 o desde navegadores que no lo informan.</p>
      </div>

      <TituloSeccion>Últimas cuentas</TituloSeccion>
      {cuentas.length === 0 ? (
        <p className="tarjeta text-suave">Todavía no se registró nadie.</p>
      ) : (
        <ul className="lista">
          {cuentas.map((c) => (
            <li key={c.email} className="px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <p className="font-semibold">
                  {c.negocio} <span className="font-normal text-suave">· {c.nombre}</span>
                </p>
                <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${etapa(c).clase}`}>{etapa(c).texto}</span>
              </div>
              <p className="text-sm break-all text-suave">{c.email}{c.rubro ? ` · ${c.rubro}` : ""}</p>
              <p className="mt-1 text-sm">
                Se registró: {cuando(c.creado)} · Último uso: {cuando(c.ultimo_uso)} · {c.presupuestos} presupuestos · {c.clientes} clientes{c.origen ? ` · Vino de: ${nombreOrigen(c.origen)}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}

      <TituloSeccion>Visitas a la página</TituloSeccion>
      <p className="tarjeta">
        Cuántas personas entran a la página (aunque no se registren), desde dónde y con qué dispositivo lo ves en{" "}
        <a
          href="https://vercel.com/dashboard"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-marca-700 underline underline-offset-2"
        >
          Vercel
        </a>{" "}
        → tu proyecto → Analytics.
      </p>
    </>
  );
}
