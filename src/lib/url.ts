import { headers } from "next/headers";

/** Dirección pública del sitio, para los links que van en emails y notificaciones. */
export async function urlBase() {
  if (process.env.URL_PUBLICA) return process.env.URL_PUBLICA.replace(/\/$/, "");
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}
