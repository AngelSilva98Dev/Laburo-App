import Link from "next/link";
import { esAdmin } from "@/lib/admin";
import { sesionActual } from "@/lib/auth";
import { Icono } from "./ui";

/** "Panel de Laburo" en el menú de la computadora. Solo aparece para los emails de ADMIN_EMAILS. */
export async function EnlaceAdmin() {
  const s = await sesionActual();
  if (!s || !esAdmin(s.usuario.email)) return null;
  return (
    <Link href="/admin" className="mb-2 flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold text-tinta hover:bg-slate-100">
      <Icono n="subir" /> Panel de Laburo
    </Link>
  );
}
