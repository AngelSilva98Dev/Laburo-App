import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { crearSesion } from "@/lib/auth";
import { ejecutar, fila, lote, nuevoId } from "@/lib/db";
import { enviarEmail, textoBienvenida } from "@/lib/email";
import { COOKIE_GOOGLE, perfilDesdeCodigo, type EstadoGoogle } from "@/lib/google";
import { urlBase } from "@/lib/url";

/**
 * Google vuelve acá después de que la persona elige su cuenta.
 * - Si ya tiene cuenta en Laburo (por Google o con el mismo email), entra.
 * - Si no, se le crea la cuenta en el momento, como en "Crear cuenta".
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const jar = await cookies();
  let estado: EstadoGoogle | null = null;
  try {
    estado = JSON.parse(jar.get(COOKIE_GOOGLE)?.value ?? "null");
  } catch {}
  jar.delete({ name: COOKIE_GOOGLE, path: "/auth/google" });

  const desde = estado?.desde ?? "ingresar";
  // Si la persona tocó "Cancelar" en Google, vuelve sin cartel de error.
  if (q.get("error") === "access_denied") redirect(`/${desde}`);

  const code = q.get("code");
  if (!estado || !code || q.get("state") !== estado.state) redirect(`/${desde}?error=google`);

  const base = await urlBase();
  const perfil = await perfilDesdeCodigo(code, estado, `${base}/auth/google/vuelta`);
  if (!perfil) redirect(`/${desde}?error=google`);

  const existente =
    (await fila<{ id: string }>("SELECT id FROM usuarios WHERE google_id = ?", [perfil.sub])) ??
    (await fila<{ id: string }>("SELECT id FROM usuarios WHERE email = ?", [perfil.email]));

  if (existente) {
    // Google ya verificó que el email es de la persona: se vincula su cuenta para la próxima.
    await ejecutar("UPDATE usuarios SET google_id = ? WHERE id = ? AND COALESCE(google_id, '') = ''", [perfil.sub, existente.id]);
    await crearSesion(existente.id);
    redirect("/inicio");
  }

  const negocioId = nuevoId();
  const usuarioId = nuevoId();
  await lote([
    // El nombre del negocio arranca con el de la persona; lo puede cambiar en "Mi negocio".
    { sql: "INSERT INTO negocios (id, nombre) VALUES (?, ?)", args: [negocioId, perfil.nombreCompleto] },
    {
      // Sin contraseña: entra con Google. Si algún día quiere una, la crea con "Olvidé mi contraseña".
      sql: "INSERT INTO usuarios (id, negocio_id, email, nombre, clave, google_id, origen, entrada) VALUES (?, ?, ?, ?, '', ?, ?, ?)",
      args: [usuarioId, negocioId, perfil.email, perfil.nombre, perfil.sub, estado.origen?.origen ?? "", estado.origen?.entrada ?? ""],
    },
  ]);
  await crearSesion(usuarioId);
  after(() => enviarEmail({ para: perfil.email, asunto: "Bienvenido a Laburo", texto: textoBienvenida(perfil.nombre, base) }));
  redirect("/inicio");
}
