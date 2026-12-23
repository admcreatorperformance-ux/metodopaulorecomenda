import { VISITANTE_ID } from "@/lib/types";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Award, Check, ChevronRight, History, Pencil, Settings, UserRound } from "@/components/p/icons";
import type { FlashParams } from "@/components/admin/flash";
import { LogoutItem } from "@/components/p/logout";
import { PerfilDados } from "@/components/p/perfil-dados";
import { BannerPagina, Barra } from "@/components/p/ui";
import { initials } from "@/lib/course";
import { loadAreaData } from "@/lib/data";
import { isDemo } from "@/lib/env";
import { courseCompletion, loadAccount } from "@/lib/extras";
import { shortDate } from "@/lib/plataforma";

export const metadata = { title: "Meu perfil | Método Paulo Recomenda" };

const fullDate = (iso: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" }).format(new Date(iso));

export default async function PerfilPage({ searchParams }: { searchParams: FlashParams }) {
  const [{ ok, erro }, data, conta] = await Promise.all([searchParams, loadAreaData(), loadAccount()]);
  // Acesso livre: perfil e certificado são de quem está logado.
  if (data.viewer.id === VISITANTE_ID) redirect("/login?next=/perfil");
  const { total, done } = courseCompletion(data);
  const percent = total ? Math.round((done / total) * 100) : 0;
  const v = data.viewer;
  const acessoTxt = conta.expiresAt ? `Acesso até ${fullDate(conta.expiresAt)}` : "Acesso sem data de término";
  const aprovado = conta.status === "active";
  const isAdmin = v.role === "admin";

  return (
    <>
      {/* Celular: menu do perfil */}
      <div className="p-perfil-mob">
        <div className="p-card p-pm-topo">
          <span className="p-foto__img">
            {v.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={v.avatarUrl} alt="" />
            ) : (
              initials(v.fullName)
            )}
          </span>
          <span className="p-pm-topo__txt">
            <b>{v.fullName}</b>
            <span>{conta.email}</span>
          </span>
          <Link href="/perfil/dados" className="p-icone-circ" aria-label="Editar dados"><Pencil /></Link>
        </div>
        <div className="p-card p-pm-jornada">
          <div className="p-pm-jornada__cab">
            <p className="p-card__titulo">Sua jornada</p>
            <b>{percent}%</b>
          </div>
          <Barra percent={percent} label="Progresso no método" />
          <p className="p-dica">{done} de {total} aulas concluídas</p>
        </div>
        <div className="p-card p-pm-menu">
          <Link href="/historico" className="p-pm-item">
            <span className="p-pm-item__icone"><History /></span>
            <span className="p-pm-item__txt">Histórico</span>
            <ChevronRight />
          </Link>
          <Link href="/certificado" className="p-pm-item">
            <span className="p-pm-item__icone"><Award /></span>
            <span className="p-pm-item__txt">Certificado</span>
            <ChevronRight />
          </Link>
          <div className="p-pm-item">
            <span className="p-pm-item__icone"><Check /></span>
            <span className="p-pm-item__txt">Meu acesso</span>
            <span className="p-pm-item__extra">{conta.expiresAt ? `até ${shortDate(conta.expiresAt)}/${new Date(conta.expiresAt).getFullYear()}` : aprovado ? "ativo" : ""}</span>
          </div>
          <Link href="/perfil/dados" className="p-pm-item">
            <span className="p-pm-item__icone"><UserRound /></span>
            <span className="p-pm-item__txt">Dados e senha</span>
            <ChevronRight />
          </Link>
          {isAdmin && (
            <Link href="/admin" className="p-pm-item">
              <span className="p-pm-item__icone"><Settings /></span>
              <span className="p-pm-item__txt">Painel admin</span>
              <span className="p-badge-equipe">EQUIPE</span>
              <ChevronRight />
            </Link>
          )}
        </div>
        {!isDemo && (
          <div className="p-card p-pm-menu">
            <LogoutItem demo={isDemo} />
          </div>
        )}
      </div>

      {/* Computador */}
      <div className="p-perfil-desk">
        <BannerPagina rotulo="CONTA" titulo="Meu" destaque="perfil" descricao="Seu nome aparece nos comentários e no certificado." />
        <div className="p-colunas">
          <div className="p-colunas__principal">
            <PerfilDados viewer={v} email={conta.email} demo={isDemo} ok={ok} erro={erro} />
          </div>
          <aside className="p-colunas__lateral">
            <div className="p-card" style={{ gap: 16 }}>
              <p className="p-card__titulo">Sua jornada</p>
              <div className="p-jornada__num"><b>{percent}%</b><span>do método</span></div>
              <Barra percent={percent} label="Progresso no método" />
              <p className="p-dica">{done} de {total} aulas concluídas</p>
              <div>
                <Link href="/historico" className="p-lista-row"><History /><span className="p-lista-row__txt">Ver histórico</span><ChevronRight className="p-lista-row__chev" /></Link>
                <Link href="/certificado" className="p-lista-row"><Award /><span className="p-lista-row__txt">Certificado</span><ChevronRight className="p-lista-row__chev" /></Link>
              </div>
            </div>
            <div className="p-card" style={{ gap: 10 }}>
              <p className="p-card__titulo">Seu acesso</p>
              <p style={{ fontSize: 14, fontWeight: 500 }}>Método Paulo Recomenda</p>
              <p className="p-dica">{acessoTxt}</p>
              {conta.status && (
                <span className={`p-pill ${aprovado ? "p-pill--ciano" : "p-pill--rosa"}`} style={{ alignSelf: "flex-start" }}>
                  {aprovado && <Check />} {aprovado ? (conta.source === "greenn" ? "Compra aprovada" : "Acesso liberado") : "Acesso encerrado"}
                </span>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
