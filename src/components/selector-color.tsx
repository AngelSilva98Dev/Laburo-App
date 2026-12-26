"use client";

import { useState, useTransition } from "react";
import { guardarColor } from "@/lib/acciones";
import { COLORES } from "@/lib/colores";
import { Icono } from "./ui";

/** Color de los presupuestos del negocio. Se guarda apenas se elige, con una muestra de cómo queda. */
export function SelectorColor({ inicial, nombre }: { inicial: string; nombre: string }) {
  const [color, setColor] = useState(inicial);
  const [aviso, setAviso] = useState<{ ok?: string; error?: string }>();
  const [guardando, iniciar] = useTransition();

  const elegir = (id: string) => {
    const antes = color;
    setColor(id);
    setAviso(undefined);
    iniciar(async () => {
      const r = await guardarColor(id).catch(() => ({ error: "No pudimos guardar el color. Fijate si tenés internet y probá de nuevo." }));
      if (r?.error) setColor(antes);
      setAviso(r ?? undefined);
    });
  };

  return (
    <section id="color" className="tarjeta mb-5 scroll-mt-20" aria-labelledby="titulo-color">
      <h2 id="titulo-color" className="text-lg font-bold">Tu color</h2>
      <p className="mt-1 text-suave">Elegí el que combine con tu logo. Lo ven tus clientes en los presupuestos, los cobros y tu perfil.</p>

      <fieldset disabled={guardando} className="mt-4">
        <legend className="sr-only">Color de tus presupuestos</legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {COLORES.map((c) => (
            <label
              key={c.id}
              className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-transparent p-2 text-sm font-semibold has-[:checked]:border-slate-400 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-marca-600"
            >
              <input type="radio" name="color" value={c.id} checked={color === c.id} onChange={() => elegir(c.id)} className="sr-only" />
              <span data-color={c.id} className="grid size-11 place-items-center rounded-full bg-marca-600 text-white">
                {color === c.id && <Icono n="check" />}
              </span>
              {c.nombre}
            </label>
          ))}
        </div>
      </fieldset>

      <div data-color={color} className="mt-4 rounded-xl border-2 border-slate-200 border-t-8 border-t-marca-600 p-4" aria-hidden="true">
        <p className="font-bold">{nombre}</p>
        <div className="mt-2 rounded-xl bg-marca-50 p-3 text-marca-900">
          <p className="text-sm font-medium">Total</p>
          <p className="text-2xl font-bold">$ 120.000</p>
        </div>
        <span className="btn btn-primario pointer-events-none mt-3 w-full"><Icono n="check" /> Aceptar presupuesto</span>
      </div>

      <p aria-live="polite" className={`mt-2 min-h-6 text-sm font-semibold ${aviso?.error ? "text-red-700" : "text-emerald-700"}`}>
        {guardando ? "" : (aviso?.error ?? aviso?.ok)}
      </p>
    </section>
  );
}
