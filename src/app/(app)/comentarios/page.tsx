import type { Metadata } from "next";
import { Formulario } from "@/components/formulario";
import { Encabezado } from "@/components/ui";
import { enviarComentario } from "@/lib/acciones";
import { TIPOS_COMENTARIO } from "@/lib/datos";
import { requerirSesion } from "@/lib/auth";

export const metadata: Metadata = { title: "Contanos qué te parece" };

export default async function Comentarios() {
  const { usuario } = await requerirSesion();
  return (
    <>
      <Encabezado
        titulo="Contanos qué te parece"
        bajada="Laburo se hace con lo que nos cuentan quienes lo usan. Leemos todos los comentarios."
        volver={{ href: "/mas", texto: "Más opciones" }}
      />
      <Formulario accion={enviarComentario} boton="Mandar comentario" limpiarAlGuardar>
        <div className="tarjeta space-y-5">
          <fieldset>
            <legend className="etiqueta">¿De qué se trata?</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(TIPOS_COMENTARIO).map(([valor, nombre], i) => (
                <label
                  key={valor}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 border-slate-300 px-3 has-[:checked]:border-marca-600 has-[:checked]:bg-marca-50 has-[:checked]:text-marca-900 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-marca-500"
                >
                  <input type="radio" name="tipo" value={valor} defaultChecked={i === 0} className="size-5 accent-marca-600" />
                  <span className="font-semibold">{nombre}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="mensaje" className="etiqueta">Tu comentario</label>
            <textarea
              id="mensaje"
              name="mensaje"
              required
              minLength={3}
              maxLength={3000}
              rows={6}
              className="campo"
              placeholder="Por ejemplo: me gustaría poder… / cuando toco … pasa …"
            />
          </div>
          <p className="ayuda">Si hace falta, te respondemos a {usuario.email}.</p>
        </div>
      </Formulario>
    </>
  );
}
