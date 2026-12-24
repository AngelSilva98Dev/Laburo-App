import Link from "next/link";
import { Icono } from "@/components/ui";

/** Partes comunes de las guías "cuánto cobrar": el cálculo del precio por hora y la invitación a Laburo. */

export const PASOS_CALCULO = [
  {
    t: "Sumá tus gastos fijos del mes",
    d: "Monotributo, obra social, nafta o SUBE, celular, herramientas que se gastan, alquiler del taller si tenés. Todo lo que pagás trabajes o no.",
  },
  {
    t: "Decidí cuánto querés ganar limpio",
    d: "Lo que necesitás para vivir, más un poco para ahorro y para los meses flojos. Si sos independiente, nadie te paga aguinaldo ni vacaciones: sumalo acá.",
  },
  {
    t: "Contá tus horas que se cobran de verdad",
    d: "No todas las horas de trabajo se cobran: viajes, presupuestos, compras de materiales y esperas también son tu tiempo. Lo normal es que se cobre entre el 60 % y el 70 % de las horas que trabajás.",
  },
  {
    t: "Dividí y redondeá",
    d: "(Gastos fijos + lo que querés ganar) ÷ horas que se cobran = tu precio mínimo por hora. Por debajo de eso, trabajás a pérdida.",
  },
];

export function CalculoPorHora() {
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold sm:text-3xl">Cómo se calcula el precio por hora</h2>
      <p className="mt-3 text-suave">
        Los precios cambian todos los meses, así que una lista de precios queda vieja enseguida. Lo que sirve siempre es saber cuál es tu
        número mínimo. La calculadora hace esta cuenta, en 4 pasos:
      </p>
      <ol className="mt-5 space-y-4">
        {PASOS_CALCULO.map((p, i) => (
          <li key={p.t} className="flex gap-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-marca-100 font-bold text-marca-900">{i + 1}</span>
            <div>
              <p className="font-semibold">{p.t}</p>
              <p className="mt-1 text-suave">{p.d}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="tarjeta mt-6 p-5">
        <p className="font-semibold">Ejemplo con números redondos</p>
        <p className="mt-2 text-suave">
          Gastos fijos $ 300.000 + querés ganar $ 1.200.000 = $ 1.500.000 por mes. Trabajás 40 horas por semana (unas 170 por mes), pero
          se cobran el 65 %: 110 horas. $ 1.500.000 ÷ 110 = <strong className="text-tinta">unos $ 13.600 la hora</strong>. Ese es tu piso,
          sin contar materiales.
        </p>
        <p className="mt-2 text-sm text-suave">
          Los números son de ejemplo: <a href="#calculadora" className="font-semibold text-marca-700 underline underline-offset-2">poné los tuyos en la calculadora</a>.
        </p>
      </div>
      <p className="mt-6 text-suave">
        Después, a los materiales sumales un porcentaje por comprarlos, llevarlos y responder si fallan (muchos suman entre un 10 % y un
        20 %). Y para saber si tu precio está en el mercado, compará con colegas, con publicaciones de la zona y con los valores de
        referencia que publican las cámaras y colegios de tu rubro.
      </p>
    </section>
  );
}

export function InvitacionLaburo({ rubro }: { rubro?: { slug: string; plural: string } }) {
  return (
    <section className="tarjeta mt-12 border-2 border-marca-200 p-6">
      <h2 className="text-2xl font-bold">Guardá tus precios en Laburo, gratis</h2>
      <ul className="mt-4 space-y-2">
        {[
          "Cargás tus precios una vez y armás cada presupuesto en un minuto.",
          "Cuando sube todo, los actualizás de una vez con un porcentaje.",
          "Mandás el presupuesto por WhatsApp y tu cliente lo acepta con un toque.",
          "Anotás señas y pagos, y sabés cuánto te deben.",
        ].map((t) => (
          <li key={t} className="flex gap-3"><Icono n="check" className="mt-0.5 size-6 shrink-0 text-marca-700" /> {t}</li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/registrarse" className="btn btn-primario text-lg">Crear mi cuenta gratis</Link>
        {rubro ? (
          <Link href={`/modelo-de-presupuesto/${rubro.slug}`} className="btn btn-secundario text-lg">Modelo de presupuesto</Link>
        ) : (
          <Link href="/modelo-de-presupuesto" className="btn btn-secundario text-lg">Modelos de presupuesto</Link>
        )}
      </div>
      <p className="mt-3 text-sm text-suave">Sin tarjeta y sin bajar nada.</p>
    </section>
  );
}
