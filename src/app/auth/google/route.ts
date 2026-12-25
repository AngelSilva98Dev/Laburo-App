import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_GOOGLE, desdeValido, googleActivo, nuevoEstado, urlAutorizacion } from "@/lib/google";
import { origenValido } from "@/lib/origen";
import { urlBase } from "@/lib/url";

/** Botón "Continuar con Google": guarda un estado de un solo uso y manda a la pantalla de Google. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const desde = desdeValido(q.get("desde"));
  if (!googleActivo()) redirect(`/${desde}`);

  const estado = nuevoEstado(desde, origenValido(q.get("origen")));
  (await cookies()).set(COOKIE_GOOGLE, JSON.stringify(estado), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/auth/google",
    maxAge: 600,
  });
  redirect(urlAutorizacion(estado, `${await urlBase()}/auth/google/vuelta`));
}
