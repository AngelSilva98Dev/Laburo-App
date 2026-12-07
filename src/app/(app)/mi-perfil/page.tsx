import type { Metadata } from "next";
import Link from "next/link";
import { BotonCopiar, Formulario } from "@/components/formulario";
import { Encabezado, Icono } from "@/components/ui";
import { guardarPerfil } from "@/lib/acciones";
import { requerirSesion } from "@/lib/auth";
import { linkWhatsApp } from "@/lib/formato";
import { sugerirSlug } from "@/lib/perfil";
import { urlBase } from "@/lib/url";

export const metadata: Metadata = { title: "Mi perfil público" };

export default async function MiPerfil() {
  const { negocio: n } = await requerirSesion();
  const base = await urlBase();
  const slug = n.perfil_slug || sugerirSlug(n.nombre);
  const url = `${base}/perfil/${slug}`;
  const publicado = !!n.perfil_activo && !!n.perfil_slug;
  const compartir = linkWhatsApp(
    "",
    `¡Hola! Te paso mi perfil con trabajos y opiniones de clientes. Si necesitás un presupuesto, escribime desde ahí: ${url}`,
  );

  return (
    <>
      <Encabezado
        titulo="Mi perfil público"
        bajada="Una página con tus datos, tus opiniones y fotos de tus trabajos, para compartir en WhatsApp, Instagram o Facebook."
        volver={{ href: "/mas", texto: "Más opciones" }}
      />

      {publicado ? (
        <div className="tarjeta mb-5 border-2 border-marca-200">
          <p className="flex items-center gap-2 font-bold text-marca-700"><Icono n="check" /> Tu perfil está publicado</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-marca-50 p-3">
            <p className="font-semibold break-all">{url.replace(/^https?:\/\//, "")}</p>
            <BotonCopiar texto={url}><Icono n="copiar" className="size-5" /> Copiar</BotonCopiar>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <a href={compartir} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
              <Icono n="whatsapp" /> Compartir por WhatsApp
            </a>
            <Link href={`/perfil/${n.perfil_slug}`} className="btn btn-secundario"><Icono n="ojo" /> Ver mi perfil</Link>
          </div>
          <p className="ayuda mt-3">Ideas: ponelo en tu estado de WhatsApp, en la biografía de Instagram o mandáselo a quien te pida referencias.</p>
        </div>
      ) : null}

      <Formulario accion={guardarPerfil} boton="Guardar perfil">
        <div className="tarjeta space-y-5">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" name="activo" value="1" defaultChecked={!!n.perfil_activo} className="mt-1 size-6 shrink-0 accent-marca-600" />
            <span>
              <span className="block font-semibold">Publicar mi perfil</span>
              <span className="block text-sm text-suave">Si lo destildás, la página deja de verse. Lo podés volver a publicar cuando quieras.</span>
            </span>
          </label>

          <div>
            <label htmlFor="slug" className="etiqueta">Dirección de tu perfil</label>
            <div className="flex items-stretch overflow-hidden rounded-xl border-2 border-slate-300 bg-superficie focus-within:border-marca-600 focus-within:ring-4 focus-within:ring-marca-100">
              <span className="flex shrink-0 items-center bg-slate-100 pl-3 pr-1 text-sm text-suave">laburoapp.com.ar/perfil/</span>
              <input
                id="slug"
                name="slug"
                required
                minLength={3}
                maxLength={40}
                pattern="[a-z0-9][a-z0-9\-]{1,38}[a-z0-9]"
                defaultValue={slug}
                autoCapitalize="none"
                autoCorrect="off"
                className="min-h-13 min-w-0 flex-1 bg-transparent px-2 text-base text-tinta outline-none"
              />
            </div>
            <p className="ayuda">Solo letras minúsculas, números y guiones. Ej: nico-electricista-caballito</p>
          </div>

          <div>
            <label htmlFor="zona" className="etiqueta">¿En qué zona trabajás? <span className="opcional">(opcional)</span></label>
            <input id="zona" name="zona" maxLength={80} className="campo" defaultValue={n.perfil_zona} placeholder="Ej: Caballito, Almagro y alrededores" />
            <p className="ayuda">Poné barrios o localidades, no tu dirección: esto lo ve cualquiera.</p>
          </div>

          <div>
            <label htmlFor="descripcion" className="etiqueta">Contá qué hacés <span className="opcional">(opcional)</span></label>
            <textarea
              id="descripcion"
              name="descripcion"
              rows={4}
              maxLength={600}
              className="campo"
              defaultValue={n.perfil_descripcion}
              placeholder="Ej: Electricista matriculado con 10 años de experiencia. Instalaciones, tableros, arreglos y urgencias. Presupuesto sin cargo."
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" name="fotos" value="1" defaultChecked={!!n.perfil_fotos} className="mt-1 size-6 shrink-0 accent-marca-600" />
            <span>
              <span className="block font-semibold">Mostrar fotos de mis trabajos</span>
              <span className="block text-sm text-suave">
                Se muestran las últimas fotos de «después» que subiste en tus trabajos. Antes de activarlo, fijate que no se vean caras, patentes ni la casa de tus clientes por fuera.
              </span>
            </span>
          </label>
        </div>

        <div className="tarjeta text-sm text-suave">
          <p className="font-semibold text-current">¿Qué más aparece?</p>
          <p className="mt-1">
            El nombre del negocio, a qué te dedicás, un botón para escribirte por WhatsApp y las opiniones de tus clientes (solo nombre y la inicial del apellido). No se muestran tu dirección, tu CUIT ni tu alias.
          </p>
          {!n.telefono && (
            <p className="mt-2 font-semibold text-amber-900">
              Para publicarlo, primero cargá tu WhatsApp en <Link href="/negocio" className="underline">Mi negocio</Link>.
            </p>
          )}
        </div>
      </Formulario>
    </>
  );
}
