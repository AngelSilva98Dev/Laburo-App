import { connection } from "next/server";
import { ejecutar } from "@/lib/db";
import { firmaBaja } from "@/lib/email";

/** Link al pie del mail de recordatorio: deja de mandarle esos mails a esa persona. */
export async function GET(request: Request) {
  await connection();
  const p = new URL(request.url).searchParams;
  const u = p.get("u") ?? "";
  const valido = !!u && p.get("f") === firmaBaja(u);
  if (valido) await ejecutar("UPDATE usuarios SET sin_recordatorios = 1 WHERE id = ?", [u]);
  const texto = valido
    ? "Listo, no te vamos a mandar más recordatorios. Tu cuenta de Laburo sigue igual."
    : "Este link no es válido. Si te siguen llegando mails, respondé uno y te damos de baja.";
  return new Response(
    `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Laburo</title><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:3rem auto;padding:0 1rem;font-size:1.15rem;line-height:1.5"><p>${texto}</p><p><a href="/">Ir a Laburo</a></p></body></html>`,
    { status: valido ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}
