/** Logo del trabajador, sobre fondo claro para que se vea bien también en modo oscuro. Si no tiene, no muestra nada. */
export function LogoNegocio({ id, nombre, className = "" }: { id: string; nombre: string; className?: string }) {
  if (!id) return null;
  // eslint-disable-next-line @next/next/no-img-element -- ya viene achicado y sale de la base
  return <img src={`/logo/${id}`} alt={`Logo de ${nombre}`} className={`shrink-0 rounded-xl object-contain ${className}`} />;
}
