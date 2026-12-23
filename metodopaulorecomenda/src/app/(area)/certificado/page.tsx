import { VISITANTE_ID } from "@/lib/types";
import { redirect } from "next/navigation";
import Link from "next/link";
import { headers } from "next/headers";
import { ArrowUpRight, Award, Check, ChevronLeft, ChevronRight, Lock } from "@/components/p/icons";
import { Flash, type FlashParams } from "@/components/admin/flash";
import { CertActions } from "@/components/p/cert-actions";
import { BannerPagina, Barra, Logo } from "@/components/p/ui";
import { issueCertificate } from "@/app/member-actions";
import { loadAreaData } from "@/lib/data";
import { courseCompletion, loadCertificate } from "@/lib/extras";
import { doneModules, shortDate } from "@/lib/plataforma";

export const metadata = { title: "Certificado | Método Paulo Recomenda" };

export default async function CertificadoPage({ searchParams }: { searchParams: FlashParams }) {
  const [{ ok, erro }, data, cert, h] = await Promise.all([searchParams, loadAreaData(), loadCertificate(), headers()]);
  // Acesso livre: perfil e certificado são de quem está logado.
  if (data.viewer.id === VISITANTE_ID) redirect("/login?next=/certificado");
  const { total, done, complete } = courseCompletion(data);
  const percent = total ? Math.round((done / total) * 100) : 0;
  const verifyUrl = cert ? `https://${h.get("host")}/verificar/${cert.id}` : "";
  const nomeOk = data.viewer.fullName.trim().split(/\s+/).length >= 2;
  const nMods = data.modules.length;
  const modsOk = doneModules(data);
  const nome = cert?.fullName ?? data.viewer.fullName;
  const data_ = cert ? new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" }).format(new Date(cert.issuedAt)) : "__/__/____";

  return (
    <>
      <Link href="/perfil" className="p-voltar no-print">
        <span><ChevronLeft /></span> Perfil
      </Link>
      <div className="no-print" style={{ display: "contents" }}>
        <BannerPagina rotulo="CERTIFICADO" titulo="Seu certificado do" destaque="método" descricao="Conclua todos os módulos para liberar seu certificado com o nome cadastrado no perfil." />
      </div>
      <Flash ok={ok} erro={erro} />
      <div className="p-colunas">
        <div className="p-colunas__principal">
          <div className="p-card" style={{ gap: 20 }}>
            <div className="p-secao__cab no-print">
              <p className="p-card__titulo">{cert ? "Seu certificado" : "Prévia"}</p>
              {cert ? (
                <span className="p-pill p-pill--ciano"><Check /> Emitido em {shortDate(cert.issuedAt)}</span>
              ) : (
                <span className="p-pill p-pill--vinho"><Lock /> {complete ? "Pronto para emitir" : `Bloqueado · ${percent}% concluído`}</span>
              )}
            </div>
            <article className="p-cert modo-escuro" aria-label="Certificado de conclusão">
              <Logo />
              <p className="p-cert__rotulo">CERTIFICADO DE CONCLUSÃO</p>
              <p className="p-cert__intro">Certificamos que</p>
              <p className="p-cert__nome">{nome}</p>
              <p className="p-cert__texto">
                concluiu o Método Paulo Recomenda, com {cert?.lessonsCompleted ?? total} aulas, em {data_}.
              </p>
              <div className="p-cert__pe">
                <div className="p-cert__assin">
                  <b>Paulo Nesi</b>
                  <span>Criador do método</span>
                </div>
                <p className="p-cert__codigo">Código de validação: {cert ? cert.id : "liberado ao emitir"}</p>
              </div>
            </article>
            {cert || !complete ? (
              <CertActions verifyUrl={verifyUrl} enabled={Boolean(cert)} />
            ) : (
              <form action={issueCertificate} className="no-print">
                <button className="p-btn p-btn--primario" type="submit"><Award /> Emitir meu certificado</button>
              </form>
            )}
            {cert && <p className="p-apoio no-print" style={{ overflowWrap: "anywhere" }}>Quem quiser conferir a autenticidade acessa: {verifyUrl}</p>}
          </div>
        </div>

        <aside className="p-colunas__lateral no-print">
          <div className="p-card" style={{ gap: 16 }}>
            <p className="p-card__titulo">Para liberar</p>
            <div className={`p-req${complete ? " p-req--ok" : ""}`}>
              <span className="p-req__check">{complete && <Check />}</span>
              <div className="p-req__txt">
                <b>Concluir {nMods === 1 ? "o módulo" : `os ${nMods} módulos`}</b>
                <span className="p-apoio">{modsOk} de {nMods} {modsOk === 1 ? "concluído" : "concluídos"}</span>
                <Barra percent={percent} label="Aulas concluídas" />
              </div>
            </div>
            <div className={`p-req${nomeOk ? " p-req--ok" : ""}`}>
              <span className="p-req__check">{nomeOk && <Check />}</span>
              <div className="p-req__txt">
                <b>Confirmar seu nome no perfil</b>
                <span className="p-apoio">{data.viewer.fullName || "Nome não informado"}</span>
              </div>
            </div>
            <Link href="/perfil" className="p-link">Editar nome no perfil <ArrowUpRight /></Link>
          </div>
          <div className="p-card">
            <p className="p-card__titulo p-card__titulo--pb">Por curso</p>
            <Link href="/modulos" className="p-curso">
              <span className="p-curso__icone"><Award /></span>
              <span className="p-curso__txt">
                <b>Método Paulo Recomenda</b>
                <span className="p-apoio">{percent}% concluído</span>
              </span>
              <ChevronRight className="p-lista-row__chev" />
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
