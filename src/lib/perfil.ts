import { fila, filas } from "./db";
import type { Negocio } from "./datos";
import type { Foto } from "./fotos";

/** Perfil público del trabajador: laburoapp.com.ar/perfil/<slug>. Solo existe si él lo publica. */

export const MAX_FOTOS_PERFIL = 12;

/** Letras minúsculas, números y guiones; entre 3 y 40 caracteres; sin guion al principio ni al final. */
export const SLUG_VALIDO = /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/;

/** "Nico Electricidad" → "nico-electricidad". */
export function sugerirSlug(nombre: string) {
  return nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

/** El negocio con ese perfil, solo si está publicado. */
export function perfilPorSlug(slug: string) {
  if (!SLUG_VALIDO.test(slug)) return Promise.resolve(null);
  return fila<Negocio>("SELECT * FROM negocios WHERE perfil_slug = ? AND perfil_activo = 1", [slug]);
}

/** Las últimas fotos de "después" de sus trabajos (solo si eligió mostrarlas). */
export function fotosDePerfil(negocioId: string) {
  return filas<Foto>(
    "SELECT id, etapa, creado FROM fotos WHERE negocio_id = ? AND etapa = 'despues' ORDER BY creado DESC LIMIT ?",
    [negocioId, MAX_FOTOS_PERFIL],
  );
}
