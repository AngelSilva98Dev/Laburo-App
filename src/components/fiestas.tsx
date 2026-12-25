import { Icono } from "./ui";
import { linkWhatsApp } from "@/lib/formato";
import { saludoFiestas } from "@/lib/fiestas";

/** Guirnalda de luces. Solo se ve en temporada (ver src/lib/fiestas.ts). */
export function Luces({ className = "" }: { className?: string }) {
  return <div className={`luces no-imprimir ${className}`} aria-hidden="true" />;
}

/** Saludo en el inicio, con un mensaje listo para mandarle a los clientes. */
export function SaludoFiestas({ hoy }: { hoy: string }) {
  const saludo = saludoFiestas(hoy);
  if (!saludo) return null;
  return (
    <section aria-labelledby="fiestas" className="mb-5 rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
      <h2 id="fiestas" className="text-lg font-bold">{saludo.titulo}</h2>
      <p className="mt-1">Un saludo a tus clientes hace que se acuerden de vos. Ya te lo dejamos escrito.</p>
      <a href={linkWhatsApp("", saludo.mensaje)} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-3 w-full sm:w-auto">
        <Icono n="whatsapp" /> Saludar por WhatsApp
      </a>
    </section>
  );
}
