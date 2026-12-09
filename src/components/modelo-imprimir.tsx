"use client";

import { Icono } from "@/components/ui";

export function BotonImprimirModelo() {
  return (
    <button type="button" className="btn btn-secundario" onClick={() => window.print()}>
      <Icono n="imprimir" /> Imprimir o guardar en PDF
    </button>
  );
}
