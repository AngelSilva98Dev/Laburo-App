import { connection } from "next/server";
import { respuestaFoto } from "@/lib/fotos";

/** Logo de un negocio. Es público: lo ven sus clientes en el presupuesto y en el perfil. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!/^[a-f0-9]{16}$/.test(id)) return new Response("No encontrado", { status: 404 });
  return respuestaFoto("SELECT datos FROM logos WHERE id = ?", [id]);
}
