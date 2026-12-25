"use client";

import { useRef, useState, useTransition } from "react";
import { borrarLogo, subirLogo } from "@/lib/acciones";
import { LogoNegocio } from "./logo-negocio";
import { Icono } from "./ui";

/**
 * Achica el logo en el celular y lo pasa a JPEG. Si tiene fondo transparente le pone fondo blanco,
 * o fondo oscuro cuando el dibujo es blanco (si no, no se vería).
 */
async function preparar(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const k = Math.min(1, 600 / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.max(1, Math.round(imagen.width * k));
  lienzo.height = Math.max(1, Math.round(imagen.height * k));
  const c = lienzo.getContext("2d")!;
  c.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();

  const { data } = c.getImageData(0, 0, lienzo.width, lienzo.height);
  let transparentes = 0;
  let visibles = 0;
  let claros = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) transparentes++;
    else {
      visibles++;
      if (Math.min(data[i], data[i + 1], data[i + 2]) > 225) claros++;
    }
  }
  c.globalCompositeOperation = "destination-over";
  c.fillStyle = transparentes > 0 && claros > visibles * 0.9 ? "#1e293b" : "#ffffff";
  c.fillRect(0, 0, lienzo.width, lienzo.height);

  let calidad = 0.92;
  let blob: Blob | null = null;
  do {
    blob = await new Promise<Blob | null>((r) => lienzo.toBlob(r, "image/jpeg", calidad));
    calidad -= 0.15;
  } while (blob && blob.size > 350_000 && calidad > 0.35);
  if (!blob) throw new Error("No se pudo procesar el logo");
  return blob;
}

/** Tarjeta para subir, cambiar o sacar el logo. Se guarda al elegirlo, sin tocar "Guardar". */
export function SubirLogo({ logoId, nombre }: { logoId: string; nombre: string }) {
  const entrada = useRef<HTMLInputElement>(null);
  const [ocupado, iniciar] = useTransition();
  const [mensaje, setMensaje] = useState<{ error?: string; ok?: string }>({});

  const subir = (archivo?: File) => {
    if (!archivo) return;
    setMensaje({});
    iniciar(async () => {
      try {
        const fd = new FormData();
        fd.set("logo", await preparar(archivo), "logo.jpg");
        const r = await subirLogo(fd);
        setMensaje(r?.error ? { error: r.error } : { ok: "Listo, tu logo ya aparece en tus presupuestos." });
      } catch {
        setMensaje({ error: "No pudimos leer esa imagen. Probá con una foto o un archivo JPG o PNG." });
      }
      if (entrada.current) entrada.current.value = "";
    });
  };

  const sacar = () => {
    if (!confirm("¿Sacar el logo de tus presupuestos?")) return;
    setMensaje({});
    iniciar(async () => {
      try {
        await borrarLogo();
        setMensaje({ ok: "Listo, sacamos el logo." });
      } catch {
        setMensaje({ error: "No pudimos sacar el logo. Probá de nuevo." });
      }
    });
  };

  return (
    <section id="logo" className="tarjeta mb-5 scroll-mt-20" aria-labelledby="titulo-logo">
      <h2 id="titulo-logo" className="text-lg font-bold">Tu logo <span className="opcional">(opcional)</span></h2>
      <p className="mt-1 text-suave">Tus clientes lo ven en tus presupuestos, en tus cobros y en tu perfil público.</p>
      <LogoNegocio id={logoId} nombre={nombre} className="mt-4 max-h-28 max-w-full border-2 border-slate-200 sm:max-w-64" />
      <input
        ref={entrada}
        id="archivo-logo"
        type="file"
        accept="image/*"
        className="peer sr-only"
        disabled={ocupado}
        onChange={(e) => subir(e.target.files?.[0])}
      />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="archivo-logo" className={`btn btn-secundario ${ocupado ? "pointer-events-none opacity-60" : ""}`}>
          <Icono n="camara" /> {ocupado ? "Guardando…" : logoId ? "Cambiar el logo" : "Subir mi logo"}
        </label>
        {logoId && (
          <button type="button" onClick={sacar} disabled={ocupado} className="btn min-h-11 font-semibold text-suave underline underline-offset-2">
            Sacar el logo
          </button>
        )}
      </div>
      {mensaje.error && <p className="aviso-error mt-3" role="alert">{mensaje.error}</p>}
      {mensaje.ok && <p className="aviso-ok mt-3" role="status">{mensaje.ok}</p>}
    </section>
  );
}
