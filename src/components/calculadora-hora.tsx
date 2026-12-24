"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { dinero } from "@/lib/formato";

/** Calculadora de precio por hora de las guías "cuánto cobrar". Todo pasa en el navegador: no se guarda nada. */

/** Semanas promedio que se trabajan por mes. */
const SEMANAS_MES = 4.25;

const conPuntos = (digitos: string) => (digitos ? new Intl.NumberFormat("es-AR").format(Number(digitos)) : "");
const soloDigitos = (texto: string) => texto.replace(/\D/g, "").slice(0, 10);

export function CalculadoraHora() {
  const id = useId();
  const [gastos, setGastos] = useState("300000");
  const [ganar, setGanar] = useState("1200000");
  const [horas, setHoras] = useState("40");
  const [cobradas, setCobradas] = useState(65);

  const horasSemana = Number(horas);
  const mal = horasSemana < 1 || horasSemana > 100;
  const total = Number(gastos) + Number(ganar);
  const horasCobradas = horasSemana * SEMANAS_MES * (cobradas / 100);
  // Se redondea para arriba, a $ 100: por debajo ya sería trabajar a pérdida.
  const porHora = !mal && total > 0 ? Math.ceil(total / horasCobradas / 100) * 100 : 0;

  return (
    <section id="calculadora" className="tarjeta mt-8 scroll-mt-4 border-2 border-marca-200 p-5 sm:p-6">
      <h2 className="text-2xl font-bold sm:text-3xl">Calculá tu precio por hora</h2>
      <p className="mt-2 text-suave">Los números son de ejemplo: cambialos por los tuyos.</p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Pesos id={`${id}-gastos`} etiqueta="Gastos fijos por mes" ayuda="Monotributo, nafta, celular, herramientas, alquiler." valor={gastos} cambiar={setGastos} />
        <Pesos id={`${id}-ganar`} etiqueta="Lo que querés ganar por mes" ayuda="Limpio, para vos. Sumale algo para vacaciones y meses flojos." valor={ganar} cambiar={setGanar} />
        <div>
          <label htmlFor={`${id}-horas`} className="etiqueta">Horas que trabajás por semana</label>
          <input
            id={`${id}-horas`}
            inputMode="numeric"
            autoComplete="off"
            className="campo"
            value={horas}
            onChange={(e) => setHoras(soloDigitos(e.target.value).slice(0, 3))}
            aria-describedby={`${id}-horas-ayuda`}
            aria-invalid={mal}
          />
          <p id={`${id}-horas-ayuda`} className="ayuda">Contá todo: viajes, compras y presupuestos también.</p>
        </div>
        <div>
          <label htmlFor={`${id}-cobradas`} className="etiqueta">
            De esas horas, cobrás el <span className="whitespace-nowrap">{cobradas} %</span>
          </label>
          <input
            id={`${id}-cobradas`}
            type="range"
            min={30}
            max={100}
            step={5}
            value={cobradas}
            onChange={(e) => setCobradas(Number(e.target.value))}
            aria-valuetext={`${cobradas} por ciento`}
            aria-describedby={`${id}-cobradas-ayuda`}
            className="h-13 w-full cursor-pointer accent-marca-600"
          />
          <p id={`${id}-cobradas-ayuda`} className="ayuda">Lo normal es entre el 60 % y el 70 %.</p>
        </div>
      </div>

      <div aria-live="polite" className="mt-6 rounded-2xl bg-destacado p-5 text-white">
        {porHora ? (
          <>
            <p>Tu precio mínimo por hora</p>
            <p className="mt-1 text-4xl font-bold break-words">{dinero(porHora)}</p>
            <p className="mt-3">
              Un trabajo de medio día (4 horas): <strong>{dinero(porHora * 4)}</strong>. De un día (8 horas): <strong>{dinero(porHora * 8)}</strong>. Los
              materiales van aparte.
            </p>
          </>
        ) : (
          <p className="font-semibold">{mal ? "Poné entre 1 y 100 horas por semana para ver tu precio." : "Completá tus gastos o lo que querés ganar para ver tu precio."}</p>
        )}
      </div>
      <p className="mt-3 text-sm text-suave">Es tu piso: por debajo de ese precio, trabajás a pérdida. No guardamos lo que escribís.</p>

      <div className="mt-5">
        <Link href="/registrarse" className="btn btn-primario w-full text-lg sm:w-auto">Armar un presupuesto gratis</Link>
      </div>
    </section>
  );
}

function Pesos(p: { id: string; etiqueta: string; ayuda: string; valor: string; cambiar: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={p.id} className="etiqueta">{p.etiqueta}</label>
      <div className="relative">
        <span aria-hidden="true" className="absolute inset-y-0 left-4 flex items-center text-suave">$</span>
        <input
          id={p.id}
          inputMode="numeric"
          autoComplete="off"
          className="campo pl-9"
          value={conPuntos(p.valor)}
          onChange={(e) => p.cambiar(soloDigitos(e.target.value))}
          aria-describedby={`${p.id}-ayuda`}
        />
      </div>
      <p id={`${p.id}-ayuda`} className="ayuda">{p.ayuda}</p>
    </div>
  );
}
