/**
 * De dónde llegó cada persona que se registra (TikTok, Google, el link de un presupuesto…).
 *
 * El navegador anota el origen de la primera visita en localStorage y lo manda al crear la cuenta.
 * No usa cookies ni identifica a nadie: solo guarda el nombre del sitio y la primera página que vio.
 * Para medir un link propio, agregarle ?desde=<nombre> (por ejemplo laburoapp.com.ar/?desde=grupo-facebook).
 */

export const CLAVE_ORIGEN = "origen";
/** Después de estos días se considera una visita nueva. */
const DIAS = 30;

export type Origen = { origen: string; entrada: string };

const NOMBRES: Record<string, string> = {
  tiktok: "TikTok",
  instagram: "Instagram",
  facebook: "Facebook",
  "grupo-facebook": "Grupos de Facebook",
  youtube: "YouTube",
  google: "Google",
  bing: "Bing",
  whatsapp: "WhatsApp",
  ia: "ChatGPT y otras IA",
  "link-cliente": "Link de un presupuesto",
  perfil: "Perfil de un trabajador",
  directo: "Directo (escribió la dirección)",
  "": "Sin dato",
};
export const nombreOrigen = (o: string) => NOMBRES[o] ?? o;

const SITIOS: [RegExp, string][] = [
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)(facebook\.com|fb\.me|messenger\.com)$/, "facebook"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)(chatgpt\.com|perplexity\.ai|claude\.ai|gemini\.google\.com)$/, "ia"],
  [/^(www\.)?google\.[a-z.]+$|^com\.google\.android\.googlequicksearchbox$/, "google"],
];

/** Averigua el origen de una visita. Los navegadores de TikTok, Instagram y Facebook no siempre dicen de dónde vienen: se reconocen por su nombre. */
export function detectarOrigen(v: { busqueda: string; referente: string; navegador: string; host: string }): string {
  const q = new URLSearchParams(v.busqueda);
  const propio = (q.get("desde") ?? q.get("utm_source") ?? "").toLowerCase();
  if (/^[a-z0-9-]{2,40}$/.test(propio)) return propio;
  if (propio === "chatgpt.com") return "ia";
  if (q.has("ttclid")) return "tiktok";
  if (q.has("gclid")) return "google";
  if (q.has("igsh") || q.has("igshid")) return "instagram";

  let sitio = "";
  try {
    sitio = new URL(v.referente).hostname.toLowerCase();
  } catch {}
  if (sitio === v.host || sitio === "accounts.google.com") sitio = "";
  const conocido = SITIOS.find(([re]) => re.test(sitio));
  if (conocido) return conocido[1];
  if (/musical_ly|bytedancewebview|tiktok/i.test(v.navegador)) return "tiktok";
  if (/instagram/i.test(v.navegador)) return "instagram";
  if (/FBAN|FBAV/.test(v.navegador)) return "facebook";
  if (q.has("fbclid")) return "facebook";
  return sitio.replace(/^www\./, "").slice(0, 40) || "directo";
}

/** Anota la primera visita. Si la primera fue "directo" y después llega por un link conocido, se queda con el link. */
export function anotarOrigen() {
  try {
    const { pathname, search, hostname } = window.location;
    // Quien abre un presupuesto o un perfil es cliente de otro: cuenta recién si después entra a Laburo.
    if (/^\/(p|perfil|auth)\//.test(pathname)) return;
    const origen = detectarOrigen({ busqueda: search, referente: document.referrer, navegador: navigator.userAgent, host: hostname });
    const previo = JSON.parse(localStorage.getItem(CLAVE_ORIGEN) ?? "null") as (Origen & { cuando: number }) | null;
    if (previo && Date.now() - previo.cuando < DIAS * 86400_000 && (previo.origen !== "directo" || origen === "directo")) return;
    localStorage.setItem(CLAVE_ORIGEN, JSON.stringify({ origen, entrada: pathname, cuando: Date.now() }));
  } catch {
    // Sin localStorage (modo privado de algunos navegadores) no se anota nada.
  }
}

export function leerOrigen(): string {
  try {
    return localStorage.getItem(CLAVE_ORIGEN) ?? "";
  } catch {
    return "";
  }
}

/** Limpia lo que mandó el navegador: puede venir vacío, roto o inventado. */
export function origenValido(texto: unknown): Origen {
  const vacio = { origen: "", entrada: "" };
  if (typeof texto !== "string" || !texto || texto.length > 400) return vacio;
  try {
    const o = JSON.parse(texto);
    return {
      origen: /^[a-z0-9.-]{1,40}$/.test(o?.origen) ? o.origen : "",
      entrada: /^\/[a-z0-9/-]{0,80}$/.test(o?.entrada) ? o.entrada : "",
    };
  } catch {
    return vacio;
  }
}
