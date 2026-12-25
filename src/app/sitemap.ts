import type { MetadataRoute } from "next";
import { GUIAS_PRECIO } from "@/lib/precios";
import { RUBROS, SITIO } from "@/lib/seo";

/** Las páginas públicas, para que Google las encuentre. */
export default function sitemap(): MetadataRoute.Sitemap {
  const fecha = new Date("2026-12-05");
  /** Portada, modelos y guías de precio: cambiaron con la calculadora y las capturas. */
  const actualizado = new Date("2026-12-24");
  /** Guías de precio: cambian cada vez que se revisan los precios de referencia. */
  const precios = new Date("2026-12-25");
  return [
    { url: SITIO, lastModified: actualizado, changeFrequency: "weekly", priority: 1 },
    { url: `${SITIO}/como-hacer-un-presupuesto`, lastModified: fecha, changeFrequency: "monthly", priority: 0.8 },
    ...RUBROS.map((r) => ({
      url: `${SITIO}/para/${r.slug}`,
      lastModified: fecha,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${SITIO}/modelo-de-presupuesto`, lastModified: new Date("2026-12-08"), changeFrequency: "monthly", priority: 0.8 },
    ...RUBROS.map((r) => ({
      url: `${SITIO}/modelo-de-presupuesto/${r.slug}`,
      lastModified: actualizado,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITIO}/cuanto-cobrar`, lastModified: precios, changeFrequency: "monthly", priority: 0.8 },
    ...RUBROS.filter((r) => GUIAS_PRECIO[r.slug]).map((r) => ({
      url: `${SITIO}/cuanto-cobrar/${r.slug}`,
      lastModified: precios,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITIO}/registrarse`, lastModified: fecha, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITIO}/terminos`, lastModified: fecha, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITIO}/privacidad`, lastModified: fecha, changeFrequency: "yearly", priority: 0.2 },
  ];
}
