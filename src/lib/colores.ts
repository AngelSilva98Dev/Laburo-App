/**
 * Colores que puede elegir cada negocio para sus presupuestos, cobros y perfil público.
 * Los tonos están en globals.css ([data-color="…"]) y con todos se lee bien el texto, en claro y en oscuro.
 */
export const COLORES = [
  { id: "", nombre: "Azul" },
  { id: "verde", nombre: "Verde" },
  { id: "turquesa", nombre: "Turquesa" },
  { id: "violeta", nombre: "Violeta" },
  { id: "bordo", nombre: "Bordó" },
  { id: "naranja", nombre: "Naranja" },
  { id: "grafito", nombre: "Grafito" },
] as const;

export const esColor = (id: string) => COLORES.some((c) => c.id === id);
