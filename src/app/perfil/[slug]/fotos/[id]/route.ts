import { connection } from "next/server";
import { respuestaFoto } from "@/lib/fotos";
import { perfilPorSlug } from "@/lib/perfil";

/** Foto de un trabajo en el perfil público: solo si el trabajador eligió mostrar fotos, y solo las de "después". */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string; id: string }> }) {
  await connection();
  const { slug, id } = await params;
  const n = await perfilPorSlug(slug);
  if (!n || !n.perfil_fotos) return new Response("No encontrada", { status: 404 });
  return respuestaFoto("SELECT datos FROM fotos WHERE id = ? AND negocio_id = ? AND etapa = 'despues'", [id, n.id]);
}
