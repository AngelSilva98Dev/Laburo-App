"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import type { InStatement } from "@libsql/client";
import { cerrarSesion, cifrarClave, claveCorrecta, crearSesion, requerirSesion, sesionActual } from "./auth";
import { esConexionDelNegocio, huellaPedido } from "./conexion";
import { avisar, avisoDePrueba } from "./avisos";
import { esColor } from "./colores";
import { CLIENTE_EJEMPLO, pagadoDePresupuesto, TIPOS_COMENTARIO } from "./datos";
import { emailLaburo, enviarEmail, textoBienvenida } from "./email";
import { origenValido } from "./origen";
import { MAX_BYTES_FOTO, MAX_BYTES_LOGO, MAX_FOTOS_POR_TRABAJO } from "./fotos";
import { SLUG_VALIDO } from "./perfil";
import { urlBase } from "./url";
import { ejecutar, fila, lote, nuevoId } from "./db";
import { calcularTotales, dinero, esFechaISO, hoyISO, MEDIOS_PAGO, CONDICIONES_IVA, montoSena, SENAS, sumarDias } from "./formato";

/** Lo que devuelve una acción cuando hay algo para avisarle a la persona. */
export type Resultado = { error?: string; ok?: string } | void;

const texto = (fd: FormData, campo: string, max = 500) =>
  String(fd.get(campo) ?? "")
    .trim()
    .slice(0, max);

/** Acepta "1500", "1.500,50" y "1500.50". */
function numero(valor: unknown) {
  let s = String(valor ?? "").trim().replace(/[^\d.,-]/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

function actualizar() {
  revalidatePath("/", "layout");
}

/* ───────────── Comentarios para Laburo ───────────── */

/** El usuario nos cuenta qué le parece la app: se guarda y llega por mail a la casilla de Laburo. */
export async function enviarComentario(fd: FormData): Promise<Resultado> {
  const { usuario, negocio } = await requerirSesion();
  const tipo = texto(fd, "tipo", 20) as keyof typeof TIPOS_COMENTARIO;
  const mensaje = texto(fd, "mensaje", 3000);
  if (!(tipo in TIPOS_COMENTARIO)) return { error: "Elegí de qué se trata tu comentario." };
  if (mensaje.length < 3) return { error: "Escribí tu comentario antes de mandarlo." };
  const hoy = await fila<{ n: number }>(
    "SELECT COUNT(*) AS n FROM comentarios WHERE usuario_id = ? AND creado >= datetime('now', '-1 day')",
    [usuario.id],
  );
  if ((hoy?.n ?? 0) >= 10) return { error: "Ya nos mandaste muchos comentarios hoy. ¡Gracias! Probá de nuevo mañana." };

  await ejecutar("INSERT INTO comentarios (id, usuario_id, negocio_id, tipo, mensaje) VALUES (?, ?, ?, ?, ?)", [
    nuevoId(),
    usuario.id,
    negocio.id,
    tipo,
    mensaje,
  ]);
  after(() =>
    enviarEmail({
      para: emailLaburo(),
      asunto: `Comentario: ${TIPOS_COMENTARIO[tipo]} (${usuario.nombre})`,
      responderA: usuario.email,
      texto: `${TIPOS_COMENTARIO[tipo]}

${mensaje}

—
De: ${usuario.nombre} <${usuario.email}>
Negocio: ${negocio.nombre}${negocio.rubro ? ` (${negocio.rubro})` : ""}
Para contestarle, respondé este mail.`,
    }),
  );
  return { ok: "¡Gracias! Lo recibimos y lo vamos a leer. Si hace falta, te respondemos por mail." };
}

/* ───────────── Cuenta ───────────── */

export async function registrarse(fd: FormData): Promise<Resultado> {
  const nombre = texto(fd, "nombre", 80);
  const negocio = texto(fd, "negocio", 80);
  const email = texto(fd, "email", 120).toLowerCase();
  const clave = String(fd.get("clave") ?? "");

  if (!nombre || !negocio) return { error: "Completá tu nombre y el nombre de tu negocio." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Revisá el email: parece que le falta algo." };
  if (clave.length < 8) return { error: "La contraseña tiene que tener al menos 8 letras o números." };
  if (await fila("SELECT id FROM usuarios WHERE email = ?", [email]))
    return { error: "Ya hay una cuenta con ese email. Probá ingresar." };

  const { origen, entrada } = origenValido(fd.get("origen"));
  const negocioId = nuevoId();
  const usuarioId = nuevoId();
  await lote([
    { sql: "INSERT INTO negocios (id, nombre) VALUES (?, ?)", args: [negocioId, negocio] },
    {
      sql: "INSERT INTO usuarios (id, negocio_id, email, nombre, clave, origen, entrada) VALUES (?, ?, ?, ?, ?, ?, ?)",
      args: [usuarioId, negocioId, email, nombre, cifrarClave(clave), origen, entrada],
    },
  ]);
  await crearSesion(usuarioId);
  // El mail de bienvenida sale después de responder, así crear la cuenta no espera a Resend.
  const base = await urlBase();
  after(() => enviarEmail({ para: email, asunto: "Bienvenido a Laburo", texto: textoBienvenida(nombre, base) }));
  redirect("/inicio");
}

export async function ingresar(fd: FormData): Promise<Resultado> {
  const email = texto(fd, "email", 120).toLowerCase();
  const clave = String(fd.get("clave") ?? "");
  // Freno contra quien prueba contraseñas: 8 errores en 15 minutos por email.
  const fallos = await fila<{ n: number }>(
    "SELECT COUNT(*) AS n FROM intentos_ingreso WHERE email = ? AND momento > datetime('now', '-15 minutes')",
    [email],
  );
  if ((fallos?.n ?? 0) >= 8)
    return { error: "Probaste muchas veces seguidas. Esperá 15 minutos o tocá “Olvidé mi contraseña”." };

  const u = await fila<{ id: string; clave: string }>("SELECT id, clave FROM usuarios WHERE email = ?", [email]);
  if (!u || !claveCorrecta(clave, u.clave)) {
    await ejecutar("INSERT INTO intentos_ingreso (email) VALUES (?)", [email]);
    return { error: "El email o la contraseña no coinciden. Probá de nuevo." };
  }
  await ejecutar("DELETE FROM intentos_ingreso WHERE email = ? OR momento < datetime('now', '-1 day')", [email]);
  await crearSesion(u.id);
  redirect("/inicio");
}

export async function salir() {
  await cerrarSesion();
  redirect("/");
}

/* ───────────── Recuperar contraseña ───────────── */

const huella = (token: string) => createHash("sha256").update(token).digest("hex");

export async function pedirRecuperacion(fd: FormData): Promise<Resultado> {
  const email = texto(fd, "email", 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Revisá el email: parece que le falta algo." };

  const u = await fila<{ id: string; nombre: string }>("SELECT id, nombre FROM usuarios WHERE email = ?", [email]);
  if (u) {
    const token = randomBytes(32).toString("hex");
    await lote([
      { sql: "DELETE FROM recuperaciones WHERE usuario_id = ? OR expira < datetime('now')", args: [u.id] },
      {
        sql: "INSERT INTO recuperaciones (token_hash, usuario_id, expira) VALUES (?, ?, datetime('now', '+1 hour'))",
        args: [huella(token), u.id],
      },
    ]);
    await enviarEmail({
      para: email,
      asunto: "Cambiá tu contraseña de Laburo",
      texto: `Hola ${u.nombre}:\n\nPara elegir una contraseña nueva, entrá a este link (vale por 1 hora):\n\n${await urlBase()}/restablecer/${token}\n\nSi no lo pediste vos, no hagas nada: tu contraseña sigue igual.\n\nLaburo`,
    });
  }
  // Siempre el mismo mensaje, exista o no la cuenta, para no revelar quién está registrado.
  return { ok: "Listo. Si ese email tiene una cuenta, en unos minutos te llega un mensaje con el link para cambiar la contraseña. Revisá también el correo no deseado." };
}

export async function restablecerClave(fd: FormData): Promise<Resultado> {
  const token = texto(fd, "token", 64);
  const clave = String(fd.get("clave") ?? "");
  if (clave.length < 8) return { error: "La contraseña tiene que tener al menos 8 letras o números." };

  const r = await fila<{ usuario_id: string }>(
    "SELECT usuario_id FROM recuperaciones WHERE token_hash = ? AND expira > datetime('now')",
    [huella(token)],
  );
  if (!r) return { error: "Este link ya venció o ya se usó. Pedí uno nuevo desde “Olvidé mi contraseña”." };

  const email = await fila<{ email: string }>("SELECT email FROM usuarios WHERE id = ?", [r.usuario_id]);
  await lote([
    { sql: "UPDATE usuarios SET clave = ? WHERE id = ?", args: [cifrarClave(clave), r.usuario_id] },
    { sql: "DELETE FROM recuperaciones WHERE usuario_id = ?", args: [r.usuario_id] },
    // Cierra las sesiones abiertas en otros dispositivos.
    { sql: "DELETE FROM sesiones WHERE usuario_id = ?", args: [r.usuario_id] },
    { sql: "DELETE FROM intentos_ingreso WHERE email = ?", args: [email?.email ?? ""] },
  ]);
  await crearSesion(r.usuario_id);
  redirect("/inicio");
}

/* ───────────── Mi negocio ───────────── */

export async function guardarNegocio(fd: FormData): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  const nombre = texto(fd, "nombre", 80);
  if (!nombre) return { error: "Escribí el nombre de tu negocio." };
  const condicion = texto(fd, "condicion_iva");
  const link = texto(fd, "link_pago", 300);
  if (link && !/^https:\/\//i.test(link)) return { error: "El link de pago tiene que empezar con https://" };
  const validez = Math.min(Math.max(Math.round(numero(fd.get("validez_dias"))) || 7, 1), 90);
  await ejecutar(
    `UPDATE negocios SET nombre = ?, rubro = ?, telefono = ?, direccion = ?, cuit = ?, condicion_iva = ?,
       alias = ?, link_pago = ?, validez_dias = ?, nota_pie = ? WHERE id = ?`,
    [
      nombre,
      texto(fd, "rubro", 80),
      texto(fd, "telefono", 40),
      texto(fd, "direccion", 160),
      texto(fd, "cuit", 20),
      condicion in CONDICIONES_IVA ? condicion : "monotributo",
      texto(fd, "alias", 60),
      link,
      validez,
      texto(fd, "nota_pie", 400),
      negocio.id,
    ],
  );
  actualizar();
  return { ok: "Listo, guardamos los datos de tu negocio." };
}

/** Color de los presupuestos, cobros y perfil. Se guarda al tocarlo. */
export async function guardarColor(color: string): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  if (!esColor(color)) return { error: "Elegí uno de los colores de la lista." };
  await ejecutar("UPDATE negocios SET color = ? WHERE id = ?", [color, negocio.id]);
  actualizar();
  return { ok: "Listo, guardamos tu color." };
}

/** Arma, cambia, publica o despublica el perfil público del trabajador. */
export async function guardarPerfil(fd: FormData): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  const activo = fd.get("activo") === "1";
  const slug = texto(fd, "slug", 40).toLowerCase();
  if (!SLUG_VALIDO.test(slug)) {
    return { error: "La dirección de tu perfil tiene que tener entre 3 y 40 letras, números o guiones (sin espacios ni acentos)." };
  }
  const ocupado = await fila("SELECT 1 AS x FROM negocios WHERE perfil_slug = ? AND id != ?", [slug, negocio.id]);
  if (ocupado) return { error: `La dirección «${slug}» ya la usa otra persona. Probá agregándole tu zona o tu nombre.` };
  if (activo && !negocio.telefono) {
    return { error: "Para publicar tu perfil, primero cargá tu WhatsApp en «Mi negocio»: es por donde te van a escribir." };
  }
  await ejecutar(
    "UPDATE negocios SET perfil_slug = ?, perfil_activo = ?, perfil_descripcion = ?, perfil_zona = ?, perfil_fotos = ? WHERE id = ?",
    [slug, activo ? 1 : 0, texto(fd, "descripcion", 600), texto(fd, "zona", 80), fd.get("fotos") === "1" ? 1 : 0, negocio.id],
  );
  actualizar();
  return { ok: activo ? "¡Listo! Tu perfil ya está publicado." : "Guardado. Tu perfil no está publicado: nadie lo puede ver." };
}

/* ───────────── Clientes ───────────── */

function datosCliente(fd: FormData, prefijo = "") {
  return [
    texto(fd, `${prefijo}nombre`, 100),
    texto(fd, `${prefijo}telefono`, 40),
    texto(fd, `${prefijo}email`, 120),
    texto(fd, `${prefijo}direccion`, 160),
    texto(fd, `${prefijo}documento`, 20),
    texto(fd, `${prefijo}notas`, 1000),
  ];
}

export async function guardarCliente(fd: FormData): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  const id = texto(fd, "id");
  const d = datosCliente(fd);
  if (!d[0]) return { error: "Escribí el nombre del cliente." };

  let destino = id;
  if (id) {
    await ejecutar(
      `UPDATE clientes SET nombre = ?, telefono = ?, email = ?, direccion = ?, documento = ?, notas = ?
       WHERE id = ? AND negocio_id = ?`,
      [...d, id, negocio.id],
    );
  } else {
    destino = nuevoId();
    await ejecutar(
      `INSERT INTO clientes (id, negocio_id, nombre, telefono, email, direccion, documento, notas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [destino, negocio.id, ...d],
    );
  }
  actualizar();
  redirect(`/clientes/${destino}`);
}

export async function borrarCliente(fd: FormData) {
  const { negocio } = await requerirSesion();
  const id = texto(fd, "id");
  const usado = await fila(
    `SELECT 1 AS x FROM documentos WHERE cliente_id = ?1 AND negocio_id = ?2
     UNION SELECT 1 FROM trabajos WHERE cliente_id = ?1 AND negocio_id = ?2`,
    [id, negocio.id],
  );
  if (usado) redirect(`/clientes/${id}`);
  await ejecutar("DELETE FROM clientes WHERE id = ? AND negocio_id = ?", [id, negocio.id]);
  actualizar();
  redirect("/clientes");
}

/** En los formularios se puede elegir un cliente existente o cargar uno nuevo ahí mismo. */
async function resolverCliente(negocioId: string, fd: FormData): Promise<{ id?: string; error?: string }> {
  const elegido = texto(fd, "cliente_id");
  if (elegido && elegido !== "nuevo") {
    const c = await fila<{ id: string }>("SELECT id FROM clientes WHERE id = ? AND negocio_id = ?", [elegido, negocioId]);
    return c ? { id: c.id } : { error: "No encontramos ese cliente. Elegilo de nuevo." };
  }
  const nombre = texto(fd, "cliente_nombre", 100);
  if (!nombre) return { error: "Elegí un cliente o escribí el nombre del cliente nuevo." };
  const id = nuevoId();
  await ejecutar(
    "INSERT INTO clientes (id, negocio_id, nombre, telefono, direccion) VALUES (?, ?, ?, ?, ?)",
    [id, negocioId, nombre, texto(fd, "cliente_telefono", 40), texto(fd, "cliente_direccion", 160)],
  );
  return { id };
}

/* ───────────── Lista de precios ───────────── */

export async function guardarPrecio(fd: FormData): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  const id = texto(fd, "id");
  const nombre = texto(fd, "nombre", 120);
  const precio = numero(fd.get("precio"));
  if (!nombre) return { error: "Escribí qué servicio o material es." };
  if (precio < 0) return { error: "El precio no puede ser negativo." };
  if (id) {
    await ejecutar("UPDATE precios SET nombre = ?, precio = ? WHERE id = ? AND negocio_id = ?", [nombre, precio, id, negocio.id]);
  } else {
    await ejecutar("INSERT INTO precios (id, negocio_id, nombre, precio) VALUES (?, ?, ?, ?)", [nuevoId(), negocio.id, nombre, precio]);
  }
  actualizar();
  return { ok: id ? "Precio actualizado." : `Agregamos "${nombre}" a tu lista.` };
}

export async function borrarPrecio(fd: FormData) {
  const { negocio } = await requerirSesion();
  await ejecutar("DELETE FROM precios WHERE id = ? AND negocio_id = ?", [texto(fd, "id"), negocio.id]);
  actualizar();
}

/** Sube (o baja) todos los precios de la lista un porcentaje. Pensado para la inflación. */
export async function ajustarPrecios(fd: FormData): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  const pct = numero(fd.get("porcentaje"));
  if (!pct || pct <= -90 || pct > 500) return { error: "Escribí un porcentaje válido, por ejemplo 10." };
  const redondeo = [1, 10, 100, 1000].includes(numero(fd.get("redondeo"))) ? numero(fd.get("redondeo")) : 100;
  await ejecutar(
    "UPDATE precios SET precio = ROUND(precio * (1 + ? / 100.0) / ?) * ? WHERE negocio_id = ?",
    [pct, redondeo, redondeo, negocio.id],
  );
  actualizar();
  return { ok: `Listo: ${pct > 0 ? "aumentamos" : "bajamos"} todos tus precios un ${Math.abs(pct)}%.` };
}

/* ───────────── Presupuestos y cobros ───────────── */

const RUTA = { presupuesto: "/presupuestos", cobro: "/cobros" } as const;

export async function guardarDoc(fd: FormData): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  const tipo = texto(fd, "tipo") === "cobro" ? "cobro" : "presupuesto";
  const id = texto(fd, "id");
  const titulo = texto(fd, "titulo", 140);
  if (!titulo) return { error: "Contá en pocas palabras qué trabajo es." };

  let crudas: { descripcion?: unknown; cantidad?: unknown; precio?: unknown }[] = [];
  try {
    crudas = JSON.parse(String(fd.get("lineas") ?? "[]"));
  } catch {}
  const lineas = (Array.isArray(crudas) ? crudas : [])
    .map((l) => ({
      descripcion: String(l.descripcion ?? "").trim().slice(0, 200),
      cantidad: numero(l.cantidad) || 1,
      precio: numero(l.precio),
    }))
    .filter((l) => l.descripcion)
    .slice(0, 100);
  if (!lineas.length) return { error: "Agregá al menos un ítem con su descripción y su precio." };
  if (lineas.some((l) => l.precio < 0 || l.cantidad < 0)) return { error: "Las cantidades y los precios no pueden ser negativos." };
  // Los modelos por oficio traen ítems sin precio: que no le lleguen al cliente en $ 0 por un descuido.
  const sinPrecio = lineas.find((l) => !l.precio);
  if (texto(fd, "modelo") && sinPrecio) {
    return { error: `Poné el precio de "${sinPrecio.descripcion}" o quitá ese ítem con el tachito.` };
  }

  const ivaPct = fd.get("iva") ? 21 : 0;
  const t = calcularTotales(lineas, numero(fd.get("descuento")), ivaPct);
  const vence = esFechaISO(texto(fd, "vence")) ? texto(fd, "vence") : null;
  const moneda = texto(fd, "moneda") === "USD" ? "USD" : "ARS";
  const notas = texto(fd, "notas", 1000);
  const sena = tipo === "presupuesto" ? (SENAS.find((s) => s === numero(fd.get("sena_pct"))) ?? 0) : 0;

  let docId = id;
  const sentencias: InStatement[] = [];

  if (id) {
    const existe = await fila("SELECT id FROM documentos WHERE id = ? AND negocio_id = ? AND tipo = ?", [id, negocio.id, tipo]);
    if (!existe) return { error: "No encontramos ese documento." };
    const cliente = await resolverCliente(negocio.id, fd);
    if (!cliente.id) return { error: cliente.error };
    sentencias.push(
      {
        sql: `UPDATE documentos SET cliente_id = ?, titulo = ?, vence = ?, notas = ?, descuento = ?, iva_pct = ?,
              subtotal = ?, total = ?, moneda = ?, sena_pct = ? WHERE id = ?`,
        args: [cliente.id, titulo, vence, notas, t.descuento, ivaPct, t.subtotal, t.total, moneda, sena, id],
      },
      { sql: "DELETE FROM lineas WHERE doc_id = ?", args: [id] },
    );
  } else {
    const cliente = await resolverCliente(negocio.id, fd);
    if (!cliente.id) return { error: cliente.error };
    docId = nuevoId();
    const sig = await fila<{ n: number }>(
      "SELECT COALESCE(MAX(numero), 0) + 1 AS n FROM documentos WHERE negocio_id = ? AND tipo = ?",
      [negocio.id, tipo],
    );
    sentencias.push({
      sql: `INSERT INTO documentos (id, negocio_id, tipo, numero, cliente_id, trabajo_id, origen_id, titulo, estado,
              fecha, vence, notas, descuento, iva_pct, subtotal, total, moneda, sena_pct, token)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'borrador', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        docId, negocio.id, tipo, sig?.n ?? 1, cliente.id,
        texto(fd, "trabajo_id") || null, texto(fd, "origen_id") || null,
        titulo, hoyISO(), vence, notas, t.descuento, ivaPct, t.subtotal, t.total, moneda, sena,
        randomBytes(16).toString("hex"),
      ],
    });
  }
  lineas.forEach((l, i) =>
    sentencias.push({
      sql: "INSERT INTO lineas (id, doc_id, descripcion, cantidad, precio, orden) VALUES (?, ?, ?, ?, ?, ?)",
      args: [nuevoId(), docId, l.descripcion, l.cantidad, l.precio, i],
    }),
  );
  await lote(sentencias);
  actualizar();
  redirect(`${RUTA[tipo]}/${docId}`);
}

export async function borrarDoc(fd: FormData) {
  const { negocio } = await requerirSesion();
  const id = texto(fd, "id");
  const doc = await fila<{ tipo: "presupuesto" | "cobro" }>("SELECT tipo FROM documentos WHERE id = ? AND negocio_id = ?", [id, negocio.id]);
  if (!doc) redirect("/inicio");
  await lote([
    { sql: "DELETE FROM pagos WHERE doc_id = ?", args: [id] },
    { sql: "DELETE FROM lineas WHERE doc_id = ?", args: [id] },
    { sql: "DELETE FROM documentos WHERE id = ?", args: [id] },
  ]);
  actualizar();
  redirect(RUTA[doc.tipo]);
}

/** Cambia el estado de un presupuesto: borrador, enviado, aprobado o rechazado. */
export async function cambiarEstadoPresupuesto(fd: FormData) {
  const { negocio } = await requerirSesion();
  const estado = texto(fd, "estado");
  if (!["borrador", "enviado", "aprobado", "rechazado"].includes(estado)) return;
  // Si deja de estar rechazado, el comentario del cliente ya no corresponde.
  await ejecutar(
    `UPDATE documentos SET estado = ?, motivo_rechazo = CASE WHEN ? = 'rechazado' THEN motivo_rechazo ELSE '' END
     WHERE id = ? AND negocio_id = ? AND tipo = 'presupuesto'`,
    [estado, estado, texto(fd, "id"), negocio.id],
  );
  actualizar();
}

/** Al tocar "Enviar por WhatsApp" el presupuesto pasa a "Esperando respuesta". */
export async function marcarEnviado(id: string) {
  const { negocio } = await requerirSesion();
  await ejecutar(
    "UPDATE documentos SET estado = 'enviado' WHERE id = ? AND negocio_id = ? AND tipo = 'presupuesto' AND estado = 'borrador'",
    [id, negocio.id],
  );
  actualizar();
}

/** ¿Quien abre el link del cliente es el mismo dueño del negocio (con su sesión iniciada)? */
async function esElDueno(negocioId: string) {
  const s = await sesionActual();
  return s?.negocio.id === negocioId;
}

/** El cliente acepta o rechaza desde el link que recibió (no necesita cuenta). */
export async function responderPresupuesto(fd: FormData) {
  const token = texto(fd, "token", 64);
  const respuesta = texto(fd, "respuesta") === "aprobado" ? "aprobado" : "rechazado";
  // Al rechazar, el cliente puede elegir un motivo rápido y dejar un comentario (las dos cosas son opcionales).
  const motivo =
    respuesta === "rechazado"
      ? [texto(fd, "motivo", 80), texto(fd, "comentario", 500)].filter(Boolean).join(". ")
      : "";
  // El dueño no puede aceptar ni rechazar su propio presupuesto desde el link del cliente.
  const dueno = await fila<{ negocio_id: string }>("SELECT negocio_id FROM documentos WHERE token = ?", [token]);
  if (!dueno || (await esElDueno(dueno.negocio_id))) return;
  const r = await ejecutar(
    "UPDATE documentos SET estado = ?, motivo_rechazo = ? WHERE token = ? AND tipo = 'presupuesto' AND estado IN ('borrador', 'enviado')",
    [respuesta, motivo, token],
  );
  if (r.rowsAffected > 0) {
    const d = await fila<{ id: string; negocio_id: string; titulo: string; total: number; moneda: string; sena_pct: number; cliente: string }>(
      `SELECT d.id, d.negocio_id, d.titulo, d.total, d.moneda, d.sena_pct, c.nombre AS cliente
       FROM documentos d JOIN clientes c ON c.id = d.cliente_id WHERE d.token = ?`,
      [token],
    );
    if (d) {
      await avisar(
        d.negocio_id,
        respuesta === "aprobado"
          ? {
              tipo: "aceptado",
              titulo: `✅ ${d.cliente} aceptó tu presupuesto`,
              texto: `"${d.titulo}" por ${dinero(d.total, d.moneda)}.${d.sena_pct > 0 ? ` Seña: ${dinero(montoSena(d.total, d.sena_pct, d.moneda), d.moneda)}.` : ""} Tocá para agendar el trabajo.`,
              enlace: `/presupuestos/${d.id}`,
            }
          : {
              tipo: "rechazado",
              titulo: `${d.cliente} rechazó tu presupuesto`,
              texto: motivo
                ? `"${d.titulo}". Te dejó un comentario: “${motivo.length > 140 ? `${motivo.slice(0, 140)}…` : motivo}”`
                : `"${d.titulo}" por ${dinero(d.total, d.moneda)}. Podés escribirle para ver si se puede ajustar.`,
              enlace: `/presupuestos/${d.id}`,
            },
      );
    }
  }
  actualizar();
}

/** El cliente toca "Avisar que ya pagué" en el link del cobro. */
export async function clienteAvisaPago(token: string) {
  if (!/^[a-f0-9]{32}$/.test(token)) return;
  const d = await fila<{ id: string; negocio_id: string; titulo: string; saldo: number; moneda: string; cliente: string }>(
    `SELECT d.id, d.negocio_id, d.titulo, d.moneda, c.nombre AS cliente,
       d.total - COALESCE((SELECT SUM(p.monto) FROM pagos p WHERE p.doc_id = d.id), 0) AS saldo
     FROM documentos d JOIN clientes c ON c.id = d.cliente_id
     WHERE d.token = ? AND d.tipo = 'cobro'`,
    [token],
  );
  if (!d || d.saldo <= 0.005 || (await esElDueno(d.negocio_id))) return;
  const enlace = `/cobros/${d.id}`;
  // Un aviso cada 10 minutos como máximo, aunque toquen el botón varias veces.
  const reciente = await fila(
    "SELECT 1 AS x FROM avisos WHERE enlace = ? AND tipo = 'pago' AND creado > datetime('now', '-10 minutes')",
    [enlace],
  );
  if (reciente) return;
  await avisar(d.negocio_id, {
    tipo: "pago",
    titulo: `💰 ${d.cliente} dice que ya te pagó`,
    texto: `"${d.titulo}": faltaban ${dinero(d.saldo, d.moneda)}. Fijate si te llegó y anotá el pago.`,
    enlace,
  });
  actualizar();
}

/** El cliente aceptó un presupuesto con seña y toca "Avisar que ya pagué la seña". */
export async function clienteAvisaSena(token: string) {
  if (!/^[a-f0-9]{32}$/.test(token)) return;
  const d = await fila<{ id: string; negocio_id: string; titulo: string; total: number; moneda: string; sena_pct: number; cliente: string }>(
    `SELECT d.id, d.negocio_id, d.titulo, d.total, d.moneda, d.sena_pct, c.nombre AS cliente
     FROM documentos d JOIN clientes c ON c.id = d.cliente_id
     WHERE d.token = ? AND d.tipo = 'presupuesto' AND d.estado = 'aprobado' AND d.sena_pct > 0`,
    [token],
  );
  if (!d || (await esElDueno(d.negocio_id))) return;
  const sena = montoSena(d.total, d.sena_pct, d.moneda);
  if ((await pagadoDePresupuesto(d.negocio_id, d.id)) >= sena - 0.005) return;
  const enlace = `/presupuestos/${d.id}`;
  const reciente = await fila(
    "SELECT 1 AS x FROM avisos WHERE enlace = ? AND tipo = 'pago' AND creado > datetime('now', '-10 minutes')",
    [enlace],
  );
  if (reciente) return;
  await avisar(d.negocio_id, {
    tipo: "pago",
    titulo: `💰 ${d.cliente} dice que ya te pagó la seña`,
    texto: `"${d.titulo}": ${dinero(sena, d.moneda)}. Fijate si te llegó y anotala.`,
    enlace,
  });
  actualizar();
}

/** Lo mismo, desde un formulario (cuando el negocio no cargó su WhatsApp). */
export async function clienteAvisaSenaForm(fd: FormData): Promise<Resultado> {
  await clienteAvisaSena(texto(fd, "token", 64));
  return { ok: "Listo, ya le avisamos. ¡Gracias!" };
}

/** Lo mismo, desde un formulario (cuando el negocio no cargó su WhatsApp). */
export async function clienteAvisaPagoForm(fd: FormData): Promise<Resultado> {
  await clienteAvisaPago(texto(fd, "token", 64));
  return { ok: "Listo, ya le avisamos. ¡Gracias!" };
}

/** El cliente deja su opinión del trabajo desde el link del cobro (una sola vez por cobro). */
export async function dejarOpinion(fd: FormData): Promise<Resultado> {
  const token = texto(fd, "token", 64);
  if (!/^[a-f0-9]{32}$/.test(token)) return { error: "No encontramos este trabajo." };
  const n = Math.round(Number(fd.get("estrellas")));
  if (!(n >= 1 && n <= 5)) return { error: "Elegí cómo te fue con el trabajo." };
  const comentario = texto(fd, "comentario", 500);
  const d = await fila<{ id: string; negocio_id: string; titulo: string; cliente: string; negocio: string; pagado: number }>(
    `SELECT d.id, d.negocio_id, d.titulo, c.nombre AS cliente, n.nombre AS negocio,
       COALESCE((SELECT SUM(p.monto) FROM pagos p WHERE p.doc_id = d.id), 0) AS pagado
     FROM documentos d JOIN clientes c ON c.id = d.cliente_id JOIN negocios n ON n.id = d.negocio_id
     WHERE d.token = ? AND d.tipo = 'cobro'`,
    [token],
  );
  if (!d) return { error: "No encontramos este trabajo." };
  if (await esElDueno(d.negocio_id)) return { error: "Esta es tu vista previa: la opinión la tiene que dejar tu cliente." };
  // Solo se opina sobre un trabajo que ya tiene al menos un pago anotado.
  if (!(Number(d.pagado) > 0)) return { error: "Vas a poder dejar tu opinión cuando el trabajo tenga un pago registrado." };
  // Si la opinión sale desde la misma conexión que usa el dueño, se guarda pero queda oculta y marcada.
  const sospechosa = (await esConexionDelNegocio(d.negocio_id, await huellaPedido())) ? 1 : 0;
  const r = await ejecutar(
    "INSERT OR IGNORE INTO opiniones (id, negocio_id, doc_id, nombre, estrellas, comentario, oculta, sospechosa) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [nuevoId(), d.negocio_id, d.id, d.cliente, n, comentario, sospechosa, sospechosa],
  );
  if (r.rowsAffected > 0 && !sospechosa) {
    await avisar(d.negocio_id, {
      tipo: "opinion",
      titulo: `⭐ ${d.cliente} te dejó su opinión`,
      texto: `${"★".repeat(n)}${"☆".repeat(5 - n)} por "${d.titulo}"${comentario ? `: “${comentario.length > 120 ? `${comentario.slice(0, 120)}…` : comentario}”` : ""}`,
      enlace: "/opiniones",
    });
  }
  actualizar();
  return { ok: `¡Gracias! ${d.negocio} ya puede ver tu opinión.` };
}

/** El trabajador oculta una opinión (o la vuelve a mostrar) para los clientes nuevos. */
export async function cambiarOpinionOculta(fd: FormData) {
  const { negocio } = await requerirSesion();
  // Las que salieron desde la conexión del propio negocio quedan ocultas siempre.
  await ejecutar("UPDATE opiniones SET oculta = CASE WHEN COALESCE(sospechosa, 0) = 1 THEN 1 ELSE ? END WHERE id = ? AND negocio_id = ?", [
    texto(fd, "oculta") === "1" ? 1 : 0,
    texto(fd, "id", 40),
    negocio.id,
  ]);
  actualizar();
}

/** Arma un presupuesto de ejemplo para ver cómo funciona sin tener que inventar nada. */
export async function crearPresupuestoEjemplo() {
  const { negocio } = await requerirSesion();
  const existente = await fila<{ id: string }>(
    `SELECT d.id FROM documentos d JOIN clientes c ON c.id = d.cliente_id
     WHERE d.negocio_id = ? AND d.tipo = 'presupuesto' AND c.nombre = ? ORDER BY d.numero DESC`,
    [negocio.id, CLIENTE_EJEMPLO],
  );
  if (existente) redirect(`/presupuestos/${existente.id}`);

  const lineas = [
    { descripcion: "Visita y diagnóstico", cantidad: 1, precio: 25000 },
    { descripcion: "Mano de obra", cantidad: 1, precio: 60000 },
    { descripcion: "Materiales", cantidad: 1, precio: 30000 },
  ];
  const t = calcularTotales(lineas, 0, 0);
  const clienteId = nuevoId();
  const docId = nuevoId();
  const sig = await fila<{ n: number }>(
    "SELECT COALESCE(MAX(numero), 0) + 1 AS n FROM documentos WHERE negocio_id = ? AND tipo = 'presupuesto'",
    [negocio.id],
  );
  const hoy = hoyISO();
  const vence = sumarDias(hoy, negocio.validez_dias || 7);
  await lote([
    {
      // El cliente de ejemplo tiene tu celular: así te lo podés mandar a vos y ver lo que recibe un cliente.
      sql: "INSERT INTO clientes (id, negocio_id, nombre, telefono, notas) VALUES (?, ?, ?, ?, ?)",
      args: [clienteId, negocio.id, CLIENTE_EJEMPLO, negocio.telefono || "", "Cliente de ejemplo: lo podés borrar cuando quieras."],
    },
    {
      sql: `INSERT INTO documentos (id, negocio_id, tipo, numero, cliente_id, titulo, estado, fecha, vence, notas,
              descuento, iva_pct, subtotal, total, moneda, token)
            VALUES (?, ?, 'presupuesto', ?, ?, ?, 'borrador', ?, ?, ?, 0, 0, ?, ?, 'ARS', ?)`,
      args: [
        docId, negocio.id, sig?.n ?? 1, clienteId, "Arreglo de ejemplo", hoy, vence,
        "Este es un presupuesto de ejemplo para ver cómo funciona Laburo.",
        t.subtotal, t.total, randomBytes(16).toString("hex"),
      ],
    },
    ...lineas.map((l, i) => ({
      sql: "INSERT INTO lineas (id, doc_id, descripcion, cantidad, precio, orden) VALUES (?, ?, ?, ?, ?, ?)",
      args: [nuevoId(), docId, l.descripcion, l.cantidad, l.precio, i],
    })),
  ]);
  actualizar();
  redirect(`/presupuestos/${docId}`);
}

/* ───────────── Avisos ───────────── */

/** Abre el aviso: lo marca como visto y lleva a lo que avisa. */
export async function abrirAviso(fd: FormData) {
  const { negocio } = await requerirSesion();
  const a = await fila<{ enlace: string }>("SELECT enlace FROM avisos WHERE id = ? AND negocio_id = ?", [
    texto(fd, "id"),
    negocio.id,
  ]);
  if (!a) redirect("/inicio");
  await ejecutar("UPDATE avisos SET leido = 1 WHERE negocio_id = ? AND enlace = ?", [negocio.id, a.enlace]);
  actualizar();
  redirect(a.enlace);
}

export async function marcarAvisosVistos() {
  const { negocio } = await requerirSesion();
  await ejecutar("UPDATE avisos SET leido = 1 WHERE negocio_id = ? AND leido = 0", [negocio.id]);
  actualizar();
}

type DatosSuscripcion = { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };

/** Guarda el celular o la computadora que aceptó recibir notificaciones. */
export async function guardarSuscripcionPush(sub: DatosSuscripcion) {
  const { negocio, usuario } = await requerirSesion();
  const endpoint = String(sub?.endpoint ?? "");
  const p256dh = String(sub?.keys?.p256dh ?? "");
  const auth = String(sub?.keys?.auth ?? "");
  if (!/^https:\/\/[^\s]{10,900}$/.test(endpoint) || !p256dh || !auth || p256dh.length > 200 || auth.length > 100) {
    return { error: "No pudimos activar los avisos en este dispositivo." };
  }
  await ejecutar(
    `INSERT INTO push_suscripciones (endpoint, negocio_id, usuario_id, p256dh, auth) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(endpoint) DO UPDATE SET negocio_id = excluded.negocio_id, usuario_id = excluded.usuario_id,
       p256dh = excluded.p256dh, auth = excluded.auth`,
    [endpoint, negocio.id, usuario.id, p256dh, auth],
  );
  return { ok: true };
}

export async function borrarSuscripcionPush(endpoint: string) {
  const { negocio } = await requerirSesion();
  await ejecutar("DELETE FROM push_suscripciones WHERE endpoint = ? AND negocio_id = ?", [String(endpoint), negocio.id]);
}

export async function probarAvisos() {
  const { negocio } = await requerirSesion();
  const enviadas = await avisoDePrueba(negocio.id);
  return enviadas > 0
    ? { ok: "Te mandamos un aviso de prueba. Debería aparecerte en unos segundos." }
    : { error: "No pudimos mandar el aviso. Desactivá y volvé a activar los avisos en este dispositivo." };
}

/** Al tocar "Recordarle por WhatsApp" queda anotado que hoy se le recordó. */
export async function marcarRecordado(id: string) {
  const { negocio } = await requerirSesion();
  await ejecutar("UPDATE documentos SET ultimo_recordatorio = ? WHERE id = ? AND negocio_id = ?", [
    hoyISO(),
    id,
    negocio.id,
  ]);
  actualizar();
}

/* ───────────── Pagos ───────────── */

export async function registrarPago(fd: FormData): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  const docId = texto(fd, "doc_id");
  const monto = numero(fd.get("monto"));
  const medio = texto(fd, "medio");
  const fecha = esFechaISO(texto(fd, "fecha")) ? texto(fd, "fecha") : hoyISO();
  const doc = await fila<{ total: number; pagado: number }>(
    `SELECT total, COALESCE((SELECT SUM(monto) FROM pagos WHERE doc_id = documentos.id), 0) AS pagado
     FROM documentos WHERE id = ? AND negocio_id = ? AND tipo = 'cobro'`,
    [docId, negocio.id],
  );
  if (!doc) return { error: "No encontramos ese cobro." };
  if (monto <= 0) return { error: "Escribí cuánto te pagaron." };
  if (monto > doc.total - doc.pagado + 0.005) return { error: "Ese monto es más de lo que falta cobrar. Revisalo." };
  await ejecutar("INSERT INTO pagos (id, negocio_id, doc_id, monto, medio, fecha) VALUES (?, ?, ?, ?, ?, ?)", [
    nuevoId(), negocio.id, docId, monto, medio in MEDIOS_PAGO ? medio : "efectivo", fecha,
  ]);
  actualizar();
  return { ok: "Pago anotado." };
}

export async function borrarPago(fd: FormData) {
  const { negocio } = await requerirSesion();
  await ejecutar("DELETE FROM pagos WHERE id = ? AND negocio_id = ?", [texto(fd, "id"), negocio.id]);
  actualizar();
}

/* ───────────── Trabajos ───────────── */

export async function guardarTrabajo(fd: FormData): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  const id = texto(fd, "id");
  const titulo = texto(fd, "titulo", 140);
  if (!titulo) return { error: "Contá en pocas palabras qué trabajo es." };
  const fecha = esFechaISO(texto(fd, "fecha")) ? texto(fd, "fecha") : null;
  const hora = /^\d{2}:\d{2}$/.test(texto(fd, "hora")) ? texto(fd, "hora") : "";

  const cliente = await resolverCliente(negocio.id, fd);
  if (!cliente.id) return { error: cliente.error };

  let direccion = texto(fd, "direccion", 160);
  if (!direccion) {
    const c = await fila<{ direccion: string }>("SELECT direccion FROM clientes WHERE id = ?", [cliente.id]);
    direccion = c?.direccion ?? "";
  }
  const descripcion = texto(fd, "descripcion", 1000);

  let destino = id;
  if (id) {
    await ejecutar(
      `UPDATE trabajos SET cliente_id = ?, titulo = ?, descripcion = ?, direccion = ?, fecha = ?, hora = ?
       WHERE id = ? AND negocio_id = ?`,
      [cliente.id, titulo, descripcion, direccion, fecha, hora, id, negocio.id],
    );
  } else {
    destino = nuevoId();
    await ejecutar(
      `INSERT INTO trabajos (id, negocio_id, cliente_id, presupuesto_id, titulo, descripcion, direccion, fecha, hora)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [destino, negocio.id, cliente.id, texto(fd, "presupuesto_id") || null, titulo, descripcion, direccion, fecha, hora],
    );
  }
  actualizar();
  redirect(`/trabajos/${destino}`);
}

/* ───────────── Logo del negocio ───────────── */

export async function subirLogo(fd: FormData): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  const archivo = fd.get("logo");
  if (!(archivo instanceof Blob) || archivo.size === 0) return { error: "No llegó el logo. Probá de nuevo." };
  if (archivo.size > MAX_BYTES_LOGO) return { error: "El logo es muy pesado. Probá con otra imagen." };
  const datos = new Uint8Array(await archivo.arrayBuffer());
  // Tiene que ser un JPEG de verdad (el celular lo convierte antes de subirlo).
  if (datos[0] !== 0xff || datos[1] !== 0xd8 || datos[2] !== 0xff) return { error: "Ese archivo no es una imagen." };
  const id = nuevoId();
  await lote([
    { sql: "DELETE FROM logos WHERE negocio_id = ?", args: [negocio.id] },
    { sql: "INSERT INTO logos (id, negocio_id, datos) VALUES (?, ?, ?)", args: [id, negocio.id, datos] },
    { sql: "UPDATE negocios SET logo_id = ? WHERE id = ?", args: [id, negocio.id] },
  ]);
  actualizar();
}

export async function borrarLogo() {
  const { negocio } = await requerirSesion();
  await lote([
    { sql: "DELETE FROM logos WHERE negocio_id = ?", args: [negocio.id] },
    { sql: "UPDATE negocios SET logo_id = '' WHERE id = ?", args: [negocio.id] },
  ]);
  actualizar();
}

/* ───────────── Fotos del trabajo ───────────── */

export async function subirFoto(fd: FormData): Promise<Resultado> {
  const { negocio } = await requerirSesion();
  const trabajoId = texto(fd, "trabajo_id");
  const etapa = texto(fd, "etapa") === "antes" ? "antes" : "despues";
  const archivo = fd.get("foto");
  if (!(archivo instanceof Blob) || archivo.size === 0) return { error: "No llegó la foto. Probá de nuevo." };
  if (archivo.size > MAX_BYTES_FOTO) return { error: "La foto es muy pesada. Probá sacarla de nuevo." };

  const datos = new Uint8Array(await archivo.arrayBuffer());
  // Tiene que ser un JPEG de verdad (el celular la convierte antes de subirla).
  if (datos[0] !== 0xff || datos[1] !== 0xd8 || datos[2] !== 0xff) return { error: "Ese archivo no es una foto." };

  const t = await fila<{ n: number }>(
    `SELECT (SELECT COUNT(*) FROM fotos WHERE trabajo_id = t.id) AS n FROM trabajos t WHERE t.id = ? AND t.negocio_id = ?`,
    [trabajoId, negocio.id],
  );
  if (!t) return { error: "No encontramos ese trabajo." };
  if (t.n >= MAX_FOTOS_POR_TRABAJO) return { error: `Llegaste al máximo de ${MAX_FOTOS_POR_TRABAJO} fotos por trabajo. Borrá alguna para agregar otra.` };

  await ejecutar("INSERT INTO fotos (id, negocio_id, trabajo_id, etapa, datos, bytes) VALUES (?, ?, ?, ?, ?, ?)", [
    nuevoId(),
    negocio.id,
    trabajoId,
    etapa,
    datos,
    datos.length,
  ]);
  actualizar();
}

export async function borrarFoto(fd: FormData) {
  const { negocio } = await requerirSesion();
  await ejecutar("DELETE FROM fotos WHERE id = ? AND negocio_id = ?", [texto(fd, "id"), negocio.id]);
  actualizar();
}

export async function cambiarEstadoTrabajo(fd: FormData) {
  const { negocio } = await requerirSesion();
  const estado = texto(fd, "estado");
  if (!["pendiente", "en_curso", "terminado", "cancelado"].includes(estado)) return;
  await ejecutar("UPDATE trabajos SET estado = ? WHERE id = ? AND negocio_id = ?", [estado, texto(fd, "id"), negocio.id]);
  actualizar();
}

export async function borrarTrabajo(fd: FormData) {
  const { negocio } = await requerirSesion();
  await lote([
    { sql: "DELETE FROM fotos WHERE trabajo_id = ? AND negocio_id = ?", args: [texto(fd, "id"), negocio.id] },
    { sql: "DELETE FROM trabajos WHERE id = ? AND negocio_id = ?", args: [texto(fd, "id"), negocio.id] },
  ]);
  actualizar();
  redirect("/agenda");
}
