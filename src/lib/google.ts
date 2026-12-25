import { createHash, randomBytes } from "node:crypto";
import type { Origen } from "./origen";

/**
 * Ingresar o crear la cuenta con Google (OAuth 2.0 + OpenID Connect, sin librerías).
 * Se activa cargando GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET. Si faltan, el botón no aparece.
 */

export const COOKIE_GOOGLE = "google_oauth";

export function googleActivo() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/** De dónde vino la persona, para volver ahí si algo sale mal. */
export type Desde = "ingresar" | "registrarse";
export const desdeValido = (v: string | null | undefined): Desde => (v === "registrarse" ? "registrarse" : "ingresar");

export type EstadoGoogle = { state: string; verifier: string; nonce: string; desde: Desde; origen?: Origen };

const azar = () => randomBytes(32).toString("base64url");

export function nuevoEstado(desde: Desde, origen: Origen): EstadoGoogle {
  return { state: azar(), verifier: azar(), nonce: azar(), desde, origen };
}

export function urlAutorizacion(e: EstadoGoogle, redirectUri: string) {
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state: e.state,
    nonce: e.nonce,
    code_challenge: createHash("sha256").update(e.verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

export type PerfilGoogle = { sub: string; email: string; nombre: string; nombreCompleto: string };

/**
 * Cambia el código que manda Google por los datos de la persona.
 * El id_token llega directo de Google por https (no pasa por el navegador), así que alcanza con revisar sus datos.
 */
export async function perfilDesdeCodigo(code: string, e: EstadoGoogle, redirectUri: string): Promise<PerfilGoogle | null> {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: e.verifier,
    }),
  });
  if (!r.ok) {
    console.error(`[Google] El token respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
    return null;
  }
  const { id_token } = (await r.json()) as { id_token?: string };
  const parte = id_token?.split(".")[1];
  if (!parte) return null;

  const d = JSON.parse(Buffer.from(parte, "base64url").toString("utf8")) as {
    iss?: string; aud?: string; exp?: number; nonce?: string; sub?: string;
    email?: string; email_verified?: boolean | string; given_name?: string; name?: string;
  };
  const emisorOk = d.iss === "https://accounts.google.com" || d.iss === "accounts.google.com";
  const verificado = d.email_verified === true || d.email_verified === "true";
  if (!emisorOk || d.aud !== process.env.GOOGLE_CLIENT_ID || (d.exp ?? 0) * 1000 < Date.now() || d.nonce !== e.nonce) return null;
  if (!d.sub || !d.email || !verificado) return null;

  const email = d.email.toLowerCase();
  const nombreCompleto = (d.name || d.given_name || email.split("@")[0]).trim().slice(0, 80);
  const nombre = (d.given_name || nombreCompleto).trim().slice(0, 80);
  return { sub: d.sub, email, nombre, nombreCompleto };
}
