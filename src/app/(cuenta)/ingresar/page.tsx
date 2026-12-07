import type { Metadata } from "next";
import Link from "next/link";
import { BotonGoogle } from "@/components/boton-google";
import { Formulario } from "@/components/formulario";
import { ingresar } from "@/lib/acciones";

export const metadata: Metadata = {
  title: "Ingresar",
  description: "Entrá a tu cuenta de Laburo para ver tus presupuestos, tu agenda y tus cobros.",
  alternates: { canonical: "/ingresar" },
};

export default function Ingresar() {
  return (
    <main>
      <h1 className="text-3xl font-bold tracking-tight">Ingresar</h1>
      <p className="mt-2 mb-6 text-suave">Entrá con Google o con el email y la contraseña de tu cuenta.</p>

      <BotonGoogle desde="ingresar" />

      <Formulario accion={ingresar} boton="Ingresar">
        <div>
          <label htmlFor="email" className="etiqueta">Email</label>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required className="campo" />
        </div>
        <div>
          <label htmlFor="clave" className="etiqueta">Contraseña</label>
          <input id="clave" name="clave" type="password" autoComplete="current-password" required className="campo" />
          <Link href="/recuperar" className="mt-1 inline-flex min-h-11 items-center font-semibold text-marca-700 underline underline-offset-2">
            Olvidé mi contraseña
          </Link>
        </div>
      </Formulario>

      <p className="mt-8 text-center">
        ¿Todavía no tenés cuenta?{" "}
        <Link href="/registrarse" className="font-semibold text-marca-700 underline underline-offset-2">Creala gratis</Link>
      </p>
    </main>
  );
}
