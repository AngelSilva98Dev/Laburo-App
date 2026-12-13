import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/seo";

/** Qué pueden recorrer los buscadores: la parte pública sí, la app y los links privados no. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/inicio", "/agenda", "/clientes", "/presupuestos", "/cobros", "/trabajos", "/precios", "/numeros",
        "/negocio", "/mi-perfil", "/mas", "/comentarios", "/ayuda", "/admin", "/p/", "/fotos/", "/exportar", "/tareas/", "/restablecer/", "/auth/",
      ],
    },
    sitemap: `${SITIO}/sitemap.xml`,
    host: SITIO,
  };
}
