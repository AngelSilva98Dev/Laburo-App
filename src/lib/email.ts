import { createHmac } from "node:crypto";

/**
 * Envío de emails con Resend (https://resend.com).
 * Necesita RESEND_API_KEY y EMAIL_REMITENTE (por ejemplo "Laburo <hola@tudominio.com.ar>").
 * Si hay EMAIL_CONTACTO, las respuestas a los emails van ahí.
 * Sin configurar, el email no sale: el contenido se muestra en la consola del servidor,
 * que alcanza para probar en tu computadora.
 */
export async function enviarEmail({
  para,
  asunto,
  texto,
  responderA,
}: {
  para: string;
  asunto: string;
  texto: string;
  /** A quién le llega si se responde este mail (si no, a EMAIL_CONTACTO). */
  responderA?: string;
}) {
  const clave = process.env.RESEND_API_KEY;
  const remitente = process.env.EMAIL_REMITENTE;
  if (!clave || !remitente) {
    console.log(`\n[Email sin enviar: falta configurar Resend]\nPara: ${para}\nAsunto: ${asunto}\n${texto}\n`);
    return false;
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    cache: "no-store",
    headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: remitente,
      to: [para],
      subject: asunto,
      text: texto,
      // El remitente no recibe mails: si la persona responde, le llega a EMAIL_CONTACTO.
      ...(responderA ? { reply_to: responderA } : process.env.EMAIL_CONTACTO ? { reply_to: process.env.EMAIL_CONTACTO } : {}),
    }),
  });
  if (!r.ok) console.error(`[Email] Resend respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.ok;
}

/** Mail de bienvenida al crear la cuenta (con email o con Google). */
export function textoBienvenida(nombre: string, base: string) {
  return `¡Hola ${nombre}!

Ya tenés tu cuenta de Laburo. Es gratis, sin prueba ni suscripción.

Para arrancar, 3 pasos:

1. Hacé tu primer presupuesto. Cargás al cliente ahí mismo y se lo mandás por WhatsApp con un toque:
${base}/presupuestos/nuevo

2. Completá los datos de tu negocio (teléfono, alias para cobrar, CUIT si tenés). Así salen en tus presupuestos:
${base}/negocio

3. Activá los avisos en el celular para enterarte al instante cuando un cliente acepta: entrá a Laburo → Más → Avisos en el celular.

Tip: agregá Laburo a la pantalla de inicio de tu celular y lo abrís como una app más.

Si tenés dudas, respondé este mail.

Laburo
${base}`;
}

/** Casilla de Laburo, donde llegan los comentarios de los usuarios. */
export function emailLaburo() {
  return process.env.EMAIL_CONTACTO?.trim() || "laburoapp.ar@gmail.com";
}

/** Firma del link "no quiero más estos mails", para que nadie pueda dar de baja a otra persona. */
export function firmaBaja(usuarioId: string) {
  // No usa CRON_SECRET: al cargarla o cambiarla dejarían de andar los links de los mails ya enviados.
  const secreto = process.env.TURSO_AUTH_TOKEN || "laburo-local";
  return createHmac("sha256", secreto).update(`baja:${usuarioId}`).digest("hex").slice(0, 24);
}

/** Mail para quien hace un tiempo que no entra: le recuerda qué puede hacer y le pregunta qué le parece. */
export function textoRecordatorio(nombre: string, base: string, linkBaja: string) {
  return `¡Hola ${nombre}!

Hace un tiempo que no entrás a Laburo, así que te recordamos que lo tenés gratis cuando lo necesites:

- Armá un presupuesto en un minuto y mandáselo por WhatsApp:
${base}/presupuestos/nuevo

- Fijate quién te debe y mandale un recordatorio de pago con un toque:
${base}/cobros

- Publicá tu perfil con opiniones y fotos de tus trabajos para conseguir clientes nuevos:
${base}/mi-perfil

Y una pregunta: ¿qué te parece Laburo? ¿Qué le cambiarías o qué te falta para usarlo más seguido?
Respondé este mail o contanos acá, nos ayuda un montón:
${base}/comentarios

Gracias,
Laburo
${base}

Si no querés recibir más estos recordatorios: ${linkBaja}`;
}
