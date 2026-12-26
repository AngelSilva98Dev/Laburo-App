import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { GrillaFotos } from "@/components/fotos";
import { LogoNegocio } from "@/components/logo-negocio";
import { Icono } from "@/components/ui";
import { sesionActual } from "@/lib/auth";
import { linkWhatsApp } from "@/lib/formato";
import { estrellas, nombreCorto, opinionesConComentario, promedioTexto, resumenOpiniones } from "@/lib/opiniones";
import { fotosDePerfil, perfilPorSlug } from "@/lib/perfil";

/** Perfil público del trabajador: lo comparte en WhatsApp o Instagram para conseguir clientes nuevos. */

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const n = await perfilPorSlug((await params).slug);
  if (!n) return { title: "Perfil no encontrado", robots: { index: false } };
  const titulo = [n.nombre, n.rubro].filter(Boolean).join(" · ");
  const descripcion =
    n.perfil_descripcion.slice(0, 160) ||
    `${n.nombre}${n.rubro ? `, ${n.rubro.toLowerCase()}` : ""}${n.perfil_zona ? ` en ${n.perfil_zona}` : ""}. Pedí tu presupuesto por WhatsApp.`;
  return { title: titulo, description: descripcion, openGraph: { title: titulo, description: descripcion } };
}

export default async function Perfil({ params }: Props) {
  await connection();
  const { slug } = await params;
  const n = await perfilPorSlug(slug);
  if (!n) notFound();
  const [sesion, resumen, opiniones, fotos] = await Promise.all([
    sesionActual(),
    resumenOpiniones(n.id, true),
    opinionesConComentario(n.id, 10),
    n.perfil_fotos ? fotosDePerfil(n.id) : [],
  ]);
  const esDueno = sesion?.negocio.id === n.id;
  const pedir = linkWhatsApp(n.telefono, `¡Hola ${n.nombre}! Vi tu perfil en Laburo y quería pedirte un presupuesto.`);

  return (
    <main data-color={n.color ?? ""} className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      {esDueno && (
        <div className="mb-4 rounded-xl border-2 border-slate-300 bg-slate-100 px-4 py-3">
          <p className="flex items-center gap-2 font-bold"><Icono n="ojo" /> Así ve tu perfil la gente</p>
          <Link href="/mi-perfil" className="mt-1 inline-block text-sm font-semibold underline underline-offset-2">Cambiar mi perfil</Link>
        </div>
      )}

      <section className="tarjeta border-t-8 border-t-marca-600 p-5 sm:p-8">
        <div className="flex items-center gap-4">
          {n.logo_id ? (
            <LogoNegocio id={n.logo_id} nombre={n.nombre} className="max-h-20 max-w-32" />
          ) : (
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-marca-600 text-3xl font-bold text-white" aria-hidden="true">
              {n.nombre.trim().charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight break-words">{n.nombre}</h1>
            {n.rubro && <p className="text-suave">{n.rubro}</p>}
            {n.perfil_zona && (
              <p className="mt-0.5 flex items-center gap-1 text-sm text-suave"><Icono n="mapa" className="size-4" /> {n.perfil_zona}</p>
            )}
          </div>
        </div>

        {resumen.cantidad > 0 && (
          <a href="#opiniones" className="mt-4 flex flex-wrap items-baseline gap-x-2">
            <span className="text-2xl text-amber-500" aria-hidden="true">{estrellas(resumen.promedio)}</span>
            <span className="font-semibold">{promedioTexto(resumen.promedio)} de 5</span>
            <span className="text-suave underline underline-offset-2">
              ({resumen.cantidad === 1 ? "1 opinión" : `${resumen.cantidad} opiniones`})
            </span>
          </a>
        )}

        {n.perfil_descripcion && <p className="mt-4 whitespace-pre-line">{n.perfil_descripcion}</p>}

        <a href={pedir} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-5 w-full text-lg">
          <Icono n="whatsapp" /> Pedir presupuesto por WhatsApp
        </a>
      </section>

      {fotos.length > 0 && (
        <section className="tarjeta mt-5" aria-labelledby="trabajos">
          <h2 id="trabajos" className="mb-3 text-lg font-bold">Trabajos realizados</h2>
          <GrillaFotos fotos={fotos} url={(id) => `/perfil/${n.perfil_slug}/fotos/${id}`} />
        </section>
      )}

      {resumen.cantidad > 0 && (
        <section id="opiniones" className="tarjeta mt-5 scroll-mt-4" aria-labelledby="titulo-opiniones">
          <h2 id="titulo-opiniones" className="text-lg font-bold">Lo que dicen sus clientes</h2>
          <p className="mt-1 text-sm text-suave">Solo pueden opinar clientes a los que {n.nombre} les cobró un trabajo con Laburo.</p>
          {opiniones.length > 0 && (
            <ul className="mt-3 space-y-3">
              {opiniones.map((o) => (
                <li key={o.id} className="rounded-xl bg-slate-50 p-3">
                  <p className="text-amber-500" aria-label={`${o.estrellas} de 5`}>{estrellas(o.estrellas)}</p>
                  <p className="mt-1 whitespace-pre-line">“{o.comentario}”</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-suave">
                    <span>{nombreCorto(o.nombre)}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-marca-700"><Icono n="check" className="size-4" /> Cliente con trabajo cobrado</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <aside className="mt-10 rounded-2xl border-2 border-slate-200 p-5 text-center">
        <p className="text-sm text-suave">Perfil hecho con Laburo</p>
        <p className="mt-1 font-semibold">¿Trabajás por tu cuenta? Armá tu perfil, hacé presupuestos y cobrá desde el celular. Gratis.</p>
        <Link href="/?desde=perfil" className="btn btn-secundario mt-3 w-full sm:w-auto">Conocé Laburo</Link>
      </aside>
    </main>
  );
}
