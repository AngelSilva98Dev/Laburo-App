/**
 * Decoración de fin de año.
 *
 * Se prende y se apaga sola según la fecha: del 8 de diciembre al 6 de enero (Reyes).
 * El script del tema (src/lib/tema.ts) pone data-fiesta en <html> y globals.css muestra
 * el gorro del logo y las lucecitas. No hay que tocar nada cuando termina la temporada.
 */
export const FIESTA_DESDE = "12-08";
export const FIESTA_HASTA = "01-06";

/** Saludo para el inicio de la app, según el día (AAAA-MM-DD). Fuera de temporada, null. */
export function saludoFiestas(hoy: string): { titulo: string; mensaje: string } | null {
  const dia = hoy.slice(5);
  if (dia >= "12-20" && dia <= "12-25")
    return {
      titulo: "¡Feliz Navidad!",
      mensaje: "¡Hola! Gracias por confiar en mi trabajo este año. ¡Te deseo una muy feliz Navidad!",
    };
  if (dia >= "12-26" && dia <= "12-30")
    return {
      titulo: "¡Felices fiestas!",
      mensaje: "¡Hola! Gracias por confiar en mi trabajo este año. ¡Felices fiestas y un gran comienzo de año!",
    };
  if (dia === "12-31" || dia <= FIESTA_HASTA)
    return {
      titulo: "¡Feliz Año Nuevo!",
      mensaje: "¡Hola! Gracias por confiar en mi trabajo. ¡Te deseo un muy feliz Año Nuevo!",
    };
  return null;
}
