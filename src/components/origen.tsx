"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { anotarOrigen, leerOrigen } from "@/lib/origen";

/** Anota de dónde llegó la visita. No muestra nada. */
export function AnotarOrigen() {
  const ruta = usePathname();
  useEffect(() => anotarOrigen(), [ruta]);
  return null;
}

/** Campo oculto del formulario de registro con el origen anotado. */
export function CampoOrigen() {
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // Los efectos de esta página corren antes que los del layout: si es la primera página que ve, todavía no se anotó.
    anotarOrigen();
    if (campo.current) campo.current.value = leerOrigen();
  }, []);
  return <input ref={campo} type="hidden" name="origen" />;
}

/** Link común a Google que además lleva el origen anotado. Sin JavaScript funciona igual, sin ese dato. */
export function LinkGoogle({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        const origen = leerOrigen();
        if (origen) e.currentTarget.href = `${href}&origen=${encodeURIComponent(origen)}`;
      }}
    >
      {children}
    </a>
  );
}
