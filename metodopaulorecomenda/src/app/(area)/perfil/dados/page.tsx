import { VISITANTE_ID } from "@/lib/types";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "@/components/p/icons";
import type { FlashParams } from "@/components/admin/flash";
import { PerfilDados } from "@/components/p/perfil-dados";
import { BannerPagina } from "@/components/p/ui";
import { loadAreaData } from "@/lib/data";
import { isDemo } from "@/lib/env";
import { loadAccount } from "@/lib/extras";

export const metadata = { title: "Dados e senha | Método Paulo Recomenda" };

export default async function PerfilDadosPage({ searchParams }: { searchParams: FlashParams }) {
  const [{ ok, erro }, data, conta] = await Promise.all([searchParams, loadAreaData(), loadAccount()]);
  // Acesso livre: perfil e certificado são de quem está logado.
  if (data.viewer.id === VISITANTE_ID) redirect("/login?next=/perfil/dados");
  return (
    <>
      <Link href="/perfil" className="p-voltar"><span><ChevronLeft /></span> Perfil</Link>
      <BannerPagina rotulo="CONTA" titulo="Dados e" destaque="senha" descricao="Seu nome aparece nos comentários e no certificado." />
      <PerfilDados viewer={data.viewer} email={conta.email} demo={isDemo} ok={ok} erro={erro} />
    </>
  );
}
