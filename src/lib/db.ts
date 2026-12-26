import { createClient, type Client, type InArgs, type InStatement } from "@libsql/client";
import fs from "node:fs";
import { randomUUID } from "node:crypto";

/**
 * Base de datos.
 * - En tu computadora: un archivo local (data/laburo.db), sin instalar nada.
 * - En producción: Turso (SQLite en la nube). Se activa con TURSO_DATABASE_URL y TURSO_AUTH_TOKEN.
 */

const g = globalThis as unknown as { __db?: Client; __dbLista?: Promise<void> };

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS negocios (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  rubro TEXT DEFAULT '',
  telefono TEXT DEFAULT '',
  direccion TEXT DEFAULT '',
  cuit TEXT DEFAULT '',
  condicion_iva TEXT DEFAULT 'monotributo',
  alias TEXT DEFAULT '',
  link_pago TEXT DEFAULT '',
  validez_dias INTEGER DEFAULT 7,
  nota_pie TEXT DEFAULT '',
  creado TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS usuarios (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL REFERENCES negocios(id),
  email TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  clave TEXT NOT NULL,
  creado TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sesiones (
  token TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  expira TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS clientes (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL REFERENCES negocios(id),
  nombre TEXT NOT NULL,
  telefono TEXT DEFAULT '',
  email TEXT DEFAULT '',
  direccion TEXT DEFAULT '',
  documento TEXT DEFAULT '',
  notas TEXT DEFAULT '',
  creado TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_clientes_negocio ON clientes(negocio_id);
CREATE TABLE IF NOT EXISTS precios (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL REFERENCES negocios(id),
  nombre TEXT NOT NULL,
  precio REAL NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_precios_negocio ON precios(negocio_id);
CREATE TABLE IF NOT EXISTS trabajos (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL REFERENCES negocios(id),
  cliente_id TEXT NOT NULL REFERENCES clientes(id),
  presupuesto_id TEXT,
  titulo TEXT NOT NULL,
  descripcion TEXT DEFAULT '',
  direccion TEXT DEFAULT '',
  fecha TEXT,
  hora TEXT DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'pendiente',
  creado TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_trabajos_negocio ON trabajos(negocio_id, fecha);
CREATE TABLE IF NOT EXISTS documentos (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL REFERENCES negocios(id),
  tipo TEXT NOT NULL,
  numero INTEGER NOT NULL,
  cliente_id TEXT NOT NULL REFERENCES clientes(id),
  trabajo_id TEXT,
  origen_id TEXT,
  titulo TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'borrador',
  fecha TEXT NOT NULL,
  vence TEXT,
  notas TEXT DEFAULT '',
  descuento REAL DEFAULT 0,
  iva_pct REAL DEFAULT 0,
  subtotal REAL DEFAULT 0,
  total REAL DEFAULT 0,
  moneda TEXT DEFAULT 'ARS',
  token TEXT NOT NULL UNIQUE,
  creado TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_documentos_negocio ON documentos(negocio_id, tipo);
CREATE TABLE IF NOT EXISTS lineas (
  id TEXT PRIMARY KEY,
  doc_id TEXT NOT NULL REFERENCES documentos(id),
  descripcion TEXT NOT NULL,
  cantidad REAL NOT NULL DEFAULT 1,
  precio REAL NOT NULL DEFAULT 0,
  orden INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_lineas_doc ON lineas(doc_id);
CREATE TABLE IF NOT EXISTS pagos (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL REFERENCES negocios(id),
  doc_id TEXT NOT NULL REFERENCES documentos(id),
  monto REAL NOT NULL,
  medio TEXT NOT NULL DEFAULT 'efectivo',
  fecha TEXT NOT NULL,
  creado TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_pagos_doc ON pagos(doc_id);
CREATE TABLE IF NOT EXISTS recuperaciones (
  token_hash TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  expira TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS intentos_ingreso (
  email TEXT NOT NULL,
  momento TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_intentos_email ON intentos_ingreso(email, momento);
CREATE TABLE IF NOT EXISTS avisos (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL REFERENCES negocios(id),
  tipo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  texto TEXT NOT NULL,
  enlace TEXT NOT NULL,
  leido INTEGER NOT NULL DEFAULT 0,
  creado TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_avisos_negocio ON avisos(negocio_id, leido, creado);
CREATE TABLE IF NOT EXISTS push_suscripciones (
  endpoint TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL REFERENCES negocios(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  creado TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_push_negocio ON push_suscripciones(negocio_id);
CREATE TABLE IF NOT EXISTS fotos (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL REFERENCES negocios(id),
  trabajo_id TEXT NOT NULL REFERENCES trabajos(id),
  etapa TEXT NOT NULL DEFAULT 'despues',
  datos BLOB NOT NULL,
  bytes INTEGER NOT NULL,
  creado TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_fotos_trabajo ON fotos(trabajo_id, etapa, creado);
CREATE TABLE IF NOT EXISTS logos (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL UNIQUE REFERENCES negocios(id),
  datos BLOB NOT NULL,
  creado TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS opiniones (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL REFERENCES negocios(id),
  doc_id TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL DEFAULT '',
  estrellas INTEGER NOT NULL,
  comentario TEXT DEFAULT '',
  creado TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_opiniones_negocio ON opiniones(negocio_id, creado);
CREATE TABLE IF NOT EXISTS conexiones (
  negocio_id TEXT NOT NULL,
  huella TEXT NOT NULL,
  visto TEXT NOT NULL,
  PRIMARY KEY (negocio_id, huella)
);
CREATE TABLE IF NOT EXISTS comentarios (
  id TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL,
  negocio_id TEXT NOT NULL,
  tipo TEXT NOT NULL,
  mensaje TEXT NOT NULL,
  creado TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS ajustes (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);
`;

/** Columnas que se agregaron después de la primera versión. Se suman solas si faltan. */
const COLUMNAS_NUEVAS: [tabla: string, columna: string, definicion: string][] = [
  ["negocios", "suscripcion_estado", "TEXT DEFAULT ''"],
  ["negocios", "suscripcion_id", "TEXT DEFAULT ''"],
  // Último aviso de fin de prueba que se mandó ("3" o "1" días antes), para no repetirlo.
  ["negocios", "aviso_prueba", "TEXT DEFAULT ''"],
  // Fecha (AAAA-MM-DD) del último recordatorio de pago que se le mandó al cliente.
  ["documentos", "ultimo_recordatorio", "TEXT DEFAULT ''"],
  // Por qué el cliente rechazó el presupuesto desde su link (el motivo que eligió y su comentario).
  ["documentos", "motivo_rechazo", "TEXT DEFAULT ''"],
  // 1 cuando ya se avisó al trabajador que este presupuesto lleva días sin respuesta (para no repetirlo).
  ["documentos", "aviso_seguimiento", "INTEGER DEFAULT 0"],
  // Seña que se pide para reservar, en % del total (0 = no se pide). Solo en presupuestos.
  ["documentos", "sena_pct", "INTEGER DEFAULT 0"],
  // Última vez que la persona usó la app (se actualiza como mucho una vez por hora).
  ["usuarios", "ultimo_uso", "TEXT DEFAULT ''"],
  // Identificador de la cuenta de Google con la que entra (vacío si entra solo con email y contraseña).
  ["usuarios", "google_id", "TEXT DEFAULT ''"],
  // 1 si el trabajador ocultó esa opinión: no se muestra a otros clientes (la sigue viendo él).
  ["opiniones", "oculta", "INTEGER DEFAULT 0"],
  // 1 si la opinión salió desde una conexión que usa el dueño del negocio: queda oculta y no se puede mostrar.
  ["opiniones", "sospechosa", "INTEGER DEFAULT 0"],
  // Perfil público (laburoapp.com.ar/perfil/<perfil_slug>): lo arma y lo publica el trabajador si quiere.
  ["negocios", "perfil_slug", "TEXT DEFAULT ''"],
  ["negocios", "perfil_activo", "INTEGER DEFAULT 0"],
  ["negocios", "perfil_descripcion", "TEXT DEFAULT ''"],
  ["negocios", "perfil_zona", "TEXT DEFAULT ''"],
  // 1 si eligió mostrar las fotos de "después" de sus trabajos en el perfil.
  ["negocios", "perfil_fotos", "INTEGER DEFAULT 0"],
  // Logo del negocio (tabla logos). Cambia en cada subida, así el celular del cliente no muestra el viejo.
  ["negocios", "logo_id", "TEXT DEFAULT ''"],
  // Color de sus presupuestos (ver colores.ts). "" es el azul de Laburo.
  ["negocios", "color", "TEXT DEFAULT ''"],
  // Cuándo se le mandó el último mail de "hace rato que no entrás" (uno por cada racha sin usar la app).
  ["usuarios", "recordatorio_enviado", "TEXT DEFAULT ''"],
  // 1 si pidió no recibir más esos mails (link al pie del mail).
  ["usuarios", "sin_recordatorios", "INTEGER DEFAULT 0"],
  // De dónde llegó al registrarse (tiktok, google, link-cliente…) y la primera página que vio. Ver origen.ts.
  ["usuarios", "origen", "TEXT DEFAULT ''"],
  ["usuarios", "entrada", "TEXT DEFAULT ''"],
];

async function preparar(c: Client) {
  await c.executeMultiple(ESQUEMA);
  for (const [tabla, columna, definicion] of COLUMNAS_NUEVAS) {
    const info = await c.execute(`PRAGMA table_info(${tabla})`);
    if (!info.rows.some((r) => r[1] === columna)) {
      await c.execute(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${definicion}`);
    }
  }
  // Índices sobre columnas nuevas: van después de crearlas.
  await c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_negocios_perfil ON negocios(perfil_slug) WHERE perfil_slug != ''");
}

function cliente(): Client {
  if (!g.__db) {
    const url = process.env.TURSO_DATABASE_URL;
    if (url) {
      g.__db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
    } else {
      fs.mkdirSync("data", { recursive: true });
      g.__db = createClient({ url: "file:data/laburo.db" });
    }
  }
  return g.__db;
}

async function db(): Promise<Client> {
  const c = cliente();
  if (!g.__dbLista) {
    g.__dbLista = preparar(c).catch((e) => {
      g.__dbLista = undefined;
      throw e;
    });
  }
  await g.__dbLista;
  return c;
}

/** Devuelve todas las filas como objetos simples. */
export async function filas<T>(sql: string, args: InArgs = []): Promise<T[]> {
  const r = await (await db()).execute({ sql, args });
  return r.rows.map((row) => Object.fromEntries(r.columns.map((col, i) => [col, row[i]])) as T);
}

/** Devuelve la primera fila o null. */
export async function fila<T>(sql: string, args: InArgs = []): Promise<T | null> {
  return (await filas<T>(sql, args))[0] ?? null;
}

export async function ejecutar(sql: string, args: InArgs = []) {
  return (await db()).execute({ sql, args });
}

/** Ejecuta varias sentencias juntas: o se guardan todas o ninguna. */
export async function lote(sentencias: InStatement[]) {
  return (await db()).batch(sentencias, "write");
}

export function nuevoId() {
  return randomUUID().replace(/-/g, "").slice(0, 16);
}
