import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after, connection } from "next/server";
import { TablaLineas } from "@/components/documentos";
import { GrillaFotos } from "@/components/fotos";
import { BotonAccion, BotonCopiar, BotonImprimir, BotonWhatsApp, Formulario } from "@/components/formulario";
import { LogoNegocio } from "@/components/logo-negocio";
import { Icono } from "@/components/ui";
import { sesionActual } from "@/lib/auth";
import { anotarConexion, huellaPedido } from "@/lib/conexion";
import { clienteAvisaPago, clienteAvisaPagoForm, clienteAvisaSena, clienteAvisaSenaForm, dejarOpinion, responderPresupuesto } from "@/lib/acciones";
import { docPorToken, lineasDe, pagadoDePresupuesto, type Negocio } from "@/lib/datos";
import { fila } from "@/lib/db";
import { fotosDeTrabajo, trabajoDeDoc } from "@/lib/fotos";
import { CONDICIONES_IVA, dinero, fechaCorta, hoyISO, linkWhatsApp, montoSena, numeroDoc } from "@/lib/formato";
import { CALIFICACIONES, estrellas, nombreCorto, opinionDeDoc, opinionesConComentario, promedioTexto, resumenOpiniones } from "@/lib/opiniones";

/** Página que ve el cliente desde el link de WhatsApp. No necesita cuenta ni instalar nada. */

/** Motivos rápidos para rechazar, para que el cliente no tenga que escribir. */
const MOTIVOS_RECHAZO = ["Me pareció caro", "Ya lo resolví con otro", "Lo dejo para más adelante", "No era lo que buscaba"];

export const metadata: Metadata = { title: "Tu presupuesto", robots: { index: false, follow: false } };

export default async function DocumentoPublico({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  if (!/^[a-f0-9]{32}$/.test(token)) notFound();
  const doc = await docPorToken(token);
  if (!doc) notFound();
  const [negocio, lineas] = await Promise.all([
    fila<Negocio>("SELECT * FROM negocios WHERE id = ?", [doc.negocio_id]),
    lineasDe(doc.id),
  ]);
  if (!negocio) notFound();
  const trabajoId = doc.tipo === "cobro" ? await trabajoDeDoc(doc) : null;
  const fotos = trabajoId ? (await fotosDeTrabajo(doc.negocio_id, trabajoId)).filter((f) => f.etapa === "despues") : [];
  // En el cobro, el cliente puede dejar su opinión. En el presupuesto, un cliente nuevo ve lo que dijeron los anteriores.
  const [sesion, miOpinion, opiniones, comentarios] = await Promise.all([
    sesionActual(),
    doc.tipo === "cobro" ? opinionDeDoc(doc.id) : null,
    doc.tipo === "presupuesto" ? resumenOpiniones(doc.negocio_id, true) : null,
    doc.tipo === "presupuesto" ? opinionesConComentario(doc.negocio_id, 3) : [],
  ]);

  // Si lo abre el mismo dueño del negocio, ve cómo le queda al cliente pero no puede aceptar, avisar pagos ni opinar.
  const esDueno = sesion?.negocio.id === doc.negocio_id;
  if (esDueno) {
    // Si lo abre desde otra conexión (por ejemplo, otro wifi), también la anotamos como suya.
    const huella = await huellaPedido();
    after(() => anotarConexion(doc.negocio_id, huella).catch(() => {}));
  }
  const hoy = hoyISO();
  const esPresupuesto = doc.tipo === "presupuesto";
  const nombreDoc = `${esPresupuesto ? "Presupuesto" : "Detalle de pago"} N° ${numeroDoc(doc.numero)}`;
  const saldo = Math.max(doc.total - doc.pagado, 0);
  const pagado = !esPresupuesto && saldo <= 0.005;
  const vencido = !!doc.vence && doc.vence < hoy;
  const puedeResponder = !esDueno && esPresupuesto && (doc.estado === "borrador" || doc.estado === "enviado") && !vencido;
  const aceptado = esPresupuesto && doc.estado === "aprobado";
  const consulta = linkWhatsApp(
    negocio.telefono,
    aceptado
      ? `Hola! Acepté el ${nombreDoc.toLowerCase()} de "${doc.titulo}". ¿Cuándo podemos coordinar?`
      : `Hola! Te escribo por el ${nombreDoc.toLowerCase()} de "${doc.titulo}".`,
  );
  // Seña: se pide en el presupuesto y se paga recién después de aceptarlo.
  const sena = esPresupuesto ? montoSena(doc.total, doc.sena_pct, doc.moneda) : 0;
  const senaPagada = aceptado && sena > 0 && (await pagadoDePresupuesto(doc.negocio_id, doc.id)) >= sena - 0.005;
  const pagarSena = aceptado && sena > 0 && !senaPagada;
  const tieneDatosDePago = !!(negocio.alias || negocio.link_pago);
  const avisoPago = linkWhatsApp(
    negocio.telefono,
    `Hola! Ya ${pagarSena ? "pagué la seña" : "hice el pago"} de "${doc.titulo}" (${dinero(pagarSena ? sena : saldo, doc.moneda)}). Te paso el comprobante.`,
  );

  return (
    <main data-color={negocio.color ?? ""} className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      {esDueno && (
        <div className="no-imprimir mb-4 rounded-xl border-2 border-slate-300 bg-slate-100 px-4 py-3">
          <p className="flex items-center gap-2 font-bold"><Icono n="ojo" /> Vista previa: así lo ve tu cliente</p>
          <p className="mt-1 text-sm">Los botones para aceptar, avisar el pago y dejar una opinión los usa solo tu cliente desde su celular.</p>
        </div>
      )}
      {/* Mensaje de estado: lo primero que ve el cliente */}
      {esPresupuesto && doc.estado === "aprobado" && (
        <p className="aviso-ok no-imprimir mb-4 flex items-center gap-2 text-lg"><Icono n="check" /> ¡Listo! Aceptaste este presupuesto. {pagarSena ? "Para reservar, falta la seña: abajo están los datos." : `${negocio.nombre} se va a comunicar con vos para coordinar.`}</p>
      )}
      {esPresupuesto && doc.estado === "rechazado" && (
        <div className="aviso-error no-imprimir mb-4">
          <p>Este presupuesto fue rechazado. Si cambiaste de idea, escribile a {negocio.nombre}.</p>
          {doc.motivo_rechazo && <p className="mt-2 text-sm whitespace-pre-line">Tu comentario: “{doc.motivo_rechazo}”</p>}
        </div>
      )}
      {esPresupuesto && vencido && doc.estado !== "aprobado" && doc.estado !== "rechazado" && (
        <p className="no-imprimir mb-4 rounded-xl border-2 border-amber-200 bg-amber-50 px-4 py-3 font-medium text-amber-950">
          Este presupuesto venció el {fechaCorta(doc.vence)}. Pedile a {negocio.nombre} que te pase los precios actualizados.
        </p>
      )}
      {pagado && <p className="aviso-ok no-imprimir mb-4 flex items-center gap-2 text-lg"><Icono n="check" /> Este trabajo ya está pago. ¡Gracias!</p>}

      <article className="tarjeta border-t-8 border-t-marca-600 p-5 sm:p-8">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-200 pb-5">
          <div className="min-w-0">
            <LogoNegocio id={negocio.logo_id} nombre={negocio.nombre} className="mb-3 max-h-24 max-w-56" />
            <p className="text-2xl font-bold tracking-tight">{negocio.nombre}</p>
            {negocio.rubro && <p className="text-suave">{negocio.rubro}</p>}
            <p className="mt-1 text-sm text-suave">
              {[negocio.telefono && `Tel. ${negocio.telefono}`, negocio.direccion].filter(Boolean).join(" · ")}
            </p>
            {negocio.cuit && (
              <p className="text-sm text-suave">
                CUIT {negocio.cuit}
                {negocio.condicion_iva !== "ninguna" && ` · ${CONDICIONES_IVA[negocio.condicion_iva] ?? ""}`}
              </p>
            )}
          </div>
          <div className="sm:text-right">
            <h1 className="text-lg font-bold">{nombreDoc}</h1>
            <p className="text-sm text-suave">Fecha: {fechaCorta(doc.fecha)}</p>
            {doc.vence && <p className="text-sm text-suave">{esPresupuesto ? "Válido hasta" : "Vence"}: {fechaCorta(doc.vence)}</p>}
          </div>
        </header>

        <div className="py-5">
          <p className="text-sm text-suave">Para</p>
          <p className="font-semibold">{doc.cliente_nombre}</p>
          <p className="mt-3 text-xl font-bold">{doc.titulo}</p>
          {/* Lo primero que se busca es el precio. En papel no hace falta: está el total al pie del detalle. */}
          <div className={`no-imprimir mt-4 rounded-2xl p-4 ${aceptado || pagado ? "bg-emerald-50 text-emerald-900" : "bg-marca-50 text-marca-900"}`}>
            <p className="font-medium">{esPresupuesto ? "Total" : pagado ? "Pagado" : doc.pagado > 0 ? "Falta pagar" : "Total a pagar"}</p>
            <p className="text-4xl font-bold tracking-tight break-words">{dinero(esPresupuesto || pagado ? doc.total : saldo, doc.moneda)}</p>
          </div>
        </div>

        <TablaLineas doc={doc} lineas={lineas} />

        {!esPresupuesto && doc.pagado > 0 && !pagado && (
          <dl className="mt-3 space-y-1">
            <div className="flex justify-between text-suave"><dt>Ya pagaste</dt><dd>– {dinero(doc.pagado, doc.moneda)}</dd></div>
            <div className="flex items-baseline justify-between text-xl font-bold text-marca-700"><dt>Falta pagar</dt><dd>{dinero(saldo, doc.moneda)}</dd></div>
          </dl>
        )}

        {doc.notas && <p className="mt-5 rounded-xl bg-slate-50 p-4 whitespace-pre-line">{doc.notas}</p>}
        {fotos.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-2 font-bold">Así quedó el trabajo</h2>
            <GrillaFotos fotos={fotos} url={(id) => `/p/${doc.token}/fotos/${id}`} />
          </section>
        )}
        {negocio.nota_pie && <p className="mt-4 text-sm whitespace-pre-line text-suave">{negocio.nota_pie}</p>}
        <p className="mt-6 border-t border-slate-200 pt-4 text-center text-xs tracking-wide text-suave uppercase">
          Documento no válido como factura
        </p>
      </article>

      {opiniones && opiniones.cantidad > 0 && (
        <section className="tarjeta no-imprimir mt-5" aria-labelledby="opiniones">
          <h2 id="opiniones" className="text-lg font-bold">Lo que dicen sus clientes</h2>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <span className="text-2xl text-amber-500" aria-hidden="true">{estrellas(opiniones.promedio)}</span>
            <span className="font-semibold">{promedioTexto(opiniones.promedio)} de 5</span>
            <span className="text-suave">({opiniones.cantidad === 1 ? "1 opinión" : `${opiniones.cantidad} opiniones`})</span>
          </p>
          {comentarios.length > 0 && (
            <ul className="mt-3 space-y-3">
              {comentarios.map((o) => (
                <li key={o.id} className="rounded-xl bg-slate-50 p-3">
                  <p className="text-amber-500" aria-label={`${o.estrellas} de 5`}>{estrellas(o.estrellas)}</p>
                  <p className="mt-1 whitespace-pre-line">“{o.comentario}”</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-suave">
                    <span>{nombreCorto(o.nombre)}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-marca-700"><Icono n="check" className="size-4" /> Cliente con trabajo cobrado</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Aceptar: queda a mano, pegado abajo, mientras el cliente lee. Al llegar al final se acomoda en su lugar. */}
      {puedeResponder && (
        <form
          action={responderPresupuesto}
          className="no-imprimir sticky bottom-3 z-10 mt-5 rounded-2xl border-2 border-marca-200 bg-superficie p-3 shadow-lg"
        >
          <input type="hidden" name="token" value={doc.token} />
          <input type="hidden" name="respuesta" value="aprobado" />
          <BotonAccion className="btn btn-primario w-full text-lg" confirmar={`¿Confirmás que aceptás el presupuesto por ${dinero(doc.total, doc.moneda)}?${sena > 0 ? ` Para reservar se pide una seña de ${dinero(sena, doc.moneda)}.` : ""}`}>
            <Icono n="check" /> Aceptar presupuesto
          </BotonAccion>
          {sena > 0 && (
            <p className="mt-2 text-center text-sm text-suave">
              Se reserva con una seña de {dinero(sena, doc.moneda)}. {tieneDatosDePago ? "Al aceptar vas a ver cómo pagarla." : `La coordinás con ${negocio.nombre}.`}
            </p>
          )}
        </form>
      )}

      {/* Qué puede hacer el cliente: una acción principal, bien clara */}
      <div className="no-imprimir mt-5 space-y-3">
        {senaPagada && <p className="aviso-ok flex items-center gap-2"><Icono n="check" /> La seña ya está paga. ¡Gracias!</p>}

        {pagarSena && !tieneDatosDePago && (
          <section className="tarjeta border-2 border-marca-200">
            <h2 className="text-lg font-bold">Seña para reservar: {dinero(sena, doc.moneda)}</h2>
            <p className="mt-1 text-suave">Escribile a {negocio.nombre} para coordinar cómo pagarla.</p>
          </section>
        )}

        {((!esPresupuesto && !pagado) || pagarSena) && tieneDatosDePago && (
          <section className="tarjeta border-2 border-marca-200">
            <h2 className="text-lg font-bold">{pagarSena ? "Pagá la seña para reservar" : "¿Cómo pagar?"}</h2>
            {pagarSena && (
              <p className="mt-1">
                <span className="text-3xl font-bold tracking-tight">{dinero(sena, doc.moneda)}</span>{" "}
                <span className="text-suave">({doc.sena_pct}% del total)</span>
              </p>
            )}
            {negocio.alias && (
              <div className="mt-3">
                <p className="text-suave">Por transferencia, a este alias o CVU:</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-marca-50 p-3">
                  <p className="text-xl font-bold break-all">{negocio.alias}</p>
                  <BotonCopiar texto={negocio.alias}><Icono n="copiar" className="size-5" /> Copiar</BotonCopiar>
                </div>
              </div>
            )}
            {negocio.link_pago && (
              <a href={negocio.link_pago} target="_blank" rel="noopener noreferrer" className="btn btn-primario mt-4 w-full">
                Pagar con Mercado Pago
              </a>
            )}
            {esDueno ? null : negocio.telefono ? (
              <BotonWhatsApp href={avisoPago} alEnviar={(pagarSena ? clienteAvisaSena : clienteAvisaPago).bind(null, doc.token)} className="btn btn-wa mt-3 w-full">
                <Icono n="whatsapp" /> {pagarSena ? "Avisar que ya pagué la seña" : "Avisar que ya pagué"}
              </BotonWhatsApp>
            ) : (
              <Formulario accion={pagarSena ? clienteAvisaSenaForm : clienteAvisaPagoForm} boton={pagarSena ? "Avisar que ya pagué la seña" : "Avisar que ya pagué"} claseBoton="btn btn-wa w-full" className="mt-3 space-y-3">
                <input type="hidden" name="token" value={doc.token} />
              </Formulario>
            )}
          </section>
        )}

        {negocio.telefono && (
          <a href={consulta} target="_blank" rel="noopener noreferrer" className={`btn w-full ${puedeResponder || !esPresupuesto || (pagarSena && tieneDatosDePago) ? "btn-secundario" : "btn-wa"}`}>
            <Icono n="whatsapp" /> {aceptado ? `Avisarle a ${negocio.nombre} por WhatsApp` : "Tengo una consulta"}
          </a>
        )}
        {!esPresupuesto && !esDueno && (miOpinion || doc.pagado > 0) && (
          <section id="opinion" className="tarjeta scroll-mt-4" aria-labelledby="titulo-opinion">
            {miOpinion ? (
              <>
                <h2 id="titulo-opinion" className="text-lg font-bold">¡Gracias por tu opinión!</h2>
                <p className="mt-1 text-2xl text-amber-500" aria-label={`${miOpinion.estrellas} de 5`}>{estrellas(miOpinion.estrellas)}</p>
                {miOpinion.comentario && <p className="mt-1 whitespace-pre-line text-suave">“{miOpinion.comentario}”</p>}
              </>
            ) : (
              <Formulario accion={dejarOpinion} boton="Enviar mi opinión" claseBoton="btn btn-primario w-full" className="space-y-4">
                <input type="hidden" name="token" value={doc.token} />
                <fieldset>
                  <legend id="titulo-opinion" className="text-lg font-bold">¿Cómo te fue con {negocio.nombre}?</legend>
                  <p className="ayuda mb-3">Tu opinión le sirve a {negocio.nombre} y a otros clientes. Es un minuto.</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                    {CALIFICACIONES.map(([n, carita, texto]) => (
                      <label
                        key={n}
                        className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 border-slate-200 px-4 font-semibold sm:flex-col sm:justify-center sm:gap-1 sm:px-2 sm:py-3 sm:text-center sm:text-sm has-[:checked]:border-marca-600 has-[:checked]:bg-marca-50 has-[:checked]:text-marca-900 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-marca-500"
                      >
                        <input type="radio" name="estrellas" value={n} required className="sr-only" />
                        <span className="text-2xl" aria-hidden="true">{carita}</span>
                        {texto}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="comentario-opinion" className="etiqueta">¿Querés contar algo más? (opcional)</label>
                  <textarea id="comentario-opinion" name="comentario" rows={3} maxLength={500} className="campo" placeholder="Ej: Llegó a horario y dejó todo limpio" />
                </div>
              </Formulario>
            )}
          </section>
        )}
        <BotonImprimir><Icono n="imprimir" /> Imprimir o guardar como PDF</BotonImprimir>

        {puedeResponder && (
          // Al tocar "No me interesa" se abre un recuadro para contar por qué (opcional). Funciona sin JavaScript.
          <details className="group pt-2">
            <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center px-3 font-semibold text-suave underline underline-offset-2 group-open:hidden [&::-webkit-details-marker]:hidden">
              No me interesa este presupuesto
            </summary>
            <form action={responderPresupuesto} className="tarjeta mt-2 space-y-4 text-left">
              <input type="hidden" name="token" value={doc.token} />
              <input type="hidden" name="respuesta" value="rechazado" />
              <fieldset>
                <legend className="text-lg font-bold">¿Nos contás por qué?</legend>
                <p className="ayuda mb-3">Es opcional, pero le sirve a {negocio.nombre} para mejorar.</p>
                <div className="flex flex-wrap gap-2">
                  {MOTIVOS_RECHAZO.map((m) => (
                    <label
                      key={m}
                      className="flex min-h-11 cursor-pointer items-center rounded-full border-2 border-slate-200 px-4 font-medium has-[:checked]:border-marca-600 has-[:checked]:bg-marca-50 has-[:checked]:text-marca-900 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-marca-500"
                    >
                      <input type="radio" name="motivo" value={m} className="sr-only" />
                      {m}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div>
                <label htmlFor="comentario" className="etiqueta">Comentario (opcional)</label>
                <textarea id="comentario" name="comentario" rows={3} maxLength={500} className="campo" placeholder="Escribí lo que quieras decirle" />
              </div>
              <BotonAccion className="btn btn-secundario w-full">Enviar y rechazar el presupuesto</BotonAccion>
            </form>
          </details>
        )}
      </div>

      <aside className="no-imprimir mt-10 rounded-2xl border-2 border-slate-200 p-5 text-center">
        <p className="text-sm text-suave">Hecho con Laburo</p>
        <p className="mt-1 font-semibold">¿Trabajás por tu cuenta? Hacé presupuestos como este y cobrá desde el celular. Gratis.</p>
        <Link href="/?desde=link-cliente" className="btn btn-secundario mt-3 w-full sm:w-auto">Conocé Laburo</Link>
      </aside>
    </main>
  );
}
