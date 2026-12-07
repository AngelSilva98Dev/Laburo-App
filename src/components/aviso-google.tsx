"use client";

import { useSearchParams } from "next/navigation";

/** Cartel cuando volver de Google salió mal (?error=google). */
export function AvisoGoogle() {
  if (useSearchParams().get("error") !== "google") return null;
  return (
    <p className="aviso-error mb-4" role="alert">
      No pudimos entrar con Google. Probá de nuevo, o usá tu email y contraseña.
    </p>
  );
}
