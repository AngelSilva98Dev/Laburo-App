import type { Metadata } from "next";
import Link from "next/link";
import { identificacion, LEGAL_VIGENCIA, TITULAR } from "@/lib/legal";

export const metadata: Metadata = { title: "Términos y condiciones" };

/**
 * BORRADOR. Texto base redactado para Argentina; tiene que revisarlo un abogado
 * antes de publicar el servicio y empezar a cobrar.
 */
export default function Terminos() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Términos y condiciones</h1>
      <p className="text-suave">Vigentes desde el {LEGAL_VIGENCIA}.</p>

      <h2>1. Quiénes somos</h2>
      <p>
        Laburo es un servicio por internet para que personas y negocios que trabajan con presupuestos organicen sus presupuestos, su agenda y sus cobros. {identificacion("El titular del servicio es")} Podés escribirnos a {TITULAR.email}.
      </p>

      <h2>2. Aceptación</h2>
      <p>
        Al crear una cuenta aceptás estos términos y la <Link href="/privacidad" className="font-semibold text-marca-700 underline">Política de privacidad</Link>. Si no estás de acuerdo, no uses el servicio. Tenés que ser mayor de 18 años.
      </p>

      <h2>3. Tu cuenta</h2>
      <ul>
        <li>Los datos que cargues al registrarte tienen que ser verdaderos.</li>
        <li>Sos responsable de cuidar tu contraseña y de lo que se haga desde tu cuenta.</li>
        <li>Si creés que alguien entró a tu cuenta sin permiso, avisanos enseguida.</li>
      </ul>

      <h2>4. Precio</h2>
      <ul>
        <li>Laburo es gratis. No te pedimos tarjeta ni ningún medio de pago.</li>
        <li>Si algún día agregamos funciones pagas, van a ser opcionales y te vamos a avisar por email y dentro del servicio con al menos 30 días de anticipación. Nunca te vamos a cobrar nada sin que lo aceptes.</li>
      </ul>

      <h2>5. Baja</h2>
      <p>Podés dejar de usar Laburo cuando quieras. Si querés que borremos tu cuenta y tus datos, escribinos a {TITULAR.email}.</p>

      <h2>6. Qué es Laburo y qué no es</h2>
      <ul>
        <li>Los presupuestos y los detalles de pago que genera Laburo son documentos internos entre vos y tu cliente. <strong>No son facturas ni comprobantes fiscales.</strong> Emitir las facturas que correspondan ante ARCA sigue siendo responsabilidad tuya.</li>
        <li>Laburo no es parte de la relación entre vos y tus clientes: no cobra por vos, no recibe ni guarda el dinero de tus trabajos y no garantiza que tus clientes te paguen.</li>
        <li>Los mensajes de WhatsApp los enviás vos, desde tu propio WhatsApp.</li>
      </ul>

      <h2>7. Uso correcto</h2>
      <p>No podés usar Laburo para actividades ilegales, para enviar mensajes no deseados, para cargar datos de personas sin tener derecho a hacerlo, ni para intentar entrar a cuentas ajenas o afectar el funcionamiento del servicio. Si pasa, podemos suspender la cuenta.</p>

      <h2>8. Tu información</h2>
      <p>
        Lo que cargás (clientes, presupuestos, trabajos, cobros) es tuyo. Lo usamos solamente para darte el servicio, como explica la <Link href="/privacidad" className="font-semibold text-marca-700 underline">Política de privacidad</Link>. Si cerrás tu cuenta, podés pedirnos una copia de tus datos antes de que los eliminemos.
      </p>

      <h2>9. Disponibilidad y responsabilidad</h2>
      <p>
        Trabajamos para que Laburo funcione siempre, pero puede haber interrupciones por mantenimiento o por fallas de terceros (internet, servidores, WhatsApp). El servicio se ofrece gratis y tal como está. Te recomendamos conservar por tu cuenta la información importante (podés descargarla en Excel desde “Más”). Nada de esto limita los derechos que te da la Ley de Defensa del Consumidor.
      </p>

      <h2>10. Cambios en estos términos</h2>
      <p>Podemos actualizar estos términos. Si el cambio es importante, te avisamos por email o dentro del servicio con al menos 30 días de anticipación.</p>

      <h2>11. Ley aplicable y reclamos</h2>
      <p>
        Estos términos se rigen por las leyes de la República Argentina. Ante cualquier problema, escribinos primero a {TITULAR.email}. Como consumidor también podés reclamar ante la autoridad de Defensa del Consumidor de tu jurisdicción y en la Ventanilla Única Federal de Defensa del Consumidor (www.argentina.gob.ar/servicio/iniciar-un-reclamo-ante-defensa-de-las-y-los-consumidores).
      </p>
    </>
  );
}
