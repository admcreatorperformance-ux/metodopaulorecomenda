import Link from "next/link";
import { Check, ChevronRight, CircleAlert, LayoutGrid, Pencil, Plus, SquarePlay, Users } from "@/components/p/icons";
import { adminLives, adminMembers, adminModules, adminSettings, adminWebhookEvents } from "@/lib/admin";
import { hourLabel, inLastWeek, shortDate, weekdayLabel } from "@/lib/plataforma";

const evento = (status: string | null, result: string) => {
  const s = (status ?? "").toLowerCase();
  if (result === "erro") return { label: "Erro", cls: "p-pill--ambar" };
  if (/charge/.test(s)) return { label: "Chargeback", cls: "p-pill--ambar" };
  if (/refund|reembols/.test(s)) return { label: "Reembolso", cls: "p-pill--rosa" };
  if (/cancel|ended|expired/.test(s)) return { label: "Cancelamento", cls: "p-pill--rosa" };
  if (/paid|active|trialing|approved/.test(s)) return { label: "Venda aprovada", cls: "p-pill--ciano" };
  return { label: status || "Aviso", cls: "p-pill--neutro" };
};
const acesso: Record<string, string> = { liberado: "Liberado", bloqueado: "Removido", ignorado: "Sem mudança", erro: "Revisar" };
const dataHora = (iso: string) =>
  `${shortDate(iso)} · ${new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso))}`;

export default async function AdminHome() {
  const [modules, lives, members, events, settings] = await Promise.all([adminModules(), adminLives(), adminMembers(), adminWebhookEvents(5), adminSettings()]);
  const lessons = modules.flatMap((m) => m.lessons);
  const published = lessons.filter((l) => l.published && modules.find((m) => m.id === l.moduleId)?.published);
  const withoutVideo = lessons.filter((l) => !l.videoId);
  const active = members.filter((m) => m.enrollmentStatus === "active");
  const semana = inLastWeek(active.map((m) => m.createdAt));
  const next = lives.filter((l) => l.status !== "encerrada").sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const naoPublicado = modules.find((m) => !m.published);

  const tarefas: { label: string; href: string; feita: boolean }[] = [
    modules.length === 0
      ? { label: "Criar o primeiro módulo", href: "/admin/modulos", feita: false }
      : { label: naoPublicado ? `Publicar o módulo ${String(naoPublicado.position).padStart(2, "0")}` : "Todos os módulos publicados", href: "/admin/modulos", feita: !naoPublicado },
    { label: withoutVideo.length ? `Subir vídeo em ${withoutVideo.length} ${withoutVideo.length === 1 ? "aula" : "aulas"}` : "Todas as aulas com vídeo", href: "/admin/modulos", feita: withoutVideo.length === 0 },
    { label: next ? `Live agendada para ${shortDate(next.startsAt)}` : "Agendar a próxima live", href: "/admin/lives", feita: Boolean(next) },
    { label: "Conferir o link da comunidade", href: "/admin/configuracoes", feita: Boolean(settings.community_url) },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <div className="p-indicadores">
        <div className="p-card p-indicador">
          <div className="p-indicador__topo">Módulos <LayoutGrid /></div>
          <b>{modules.length}</b>
          <span className="p-indicador__sub">{modules.filter((m) => m.published).length} publicados</span>
        </div>
        <div className="p-card p-indicador">
          <div className="p-indicador__topo">Aulas publicadas <SquarePlay /></div>
          <b>{published.length}</b>
          <span className="p-indicador__sub">de {lessons.length} cadastradas</span>
        </div>
        <div className="p-card p-indicador">
          <div className="p-indicador__topo">Alunos com acesso <Users /></div>
          <b>{active.length.toLocaleString("pt-BR")}</b>
          <span className={`p-indicador__sub${semana ? " p-indicador__sub--pos" : ""}`}>{semana ? `+${semana} esta semana` : "nenhum novo esta semana"}</span>
        </div>
        <div className={`p-card p-indicador${withoutVideo.length ? " p-indicador--alerta" : ""}`}>
          <div className="p-indicador__topo">Aulas sem vídeo <CircleAlert /></div>
          <b>{withoutVideo.length}</b>
          <span className={`p-indicador__sub${withoutVideo.length ? " p-indicador__sub--alerta" : ""}`}>{withoutVideo.length ? "revisar antes de publicar" : "tudo certo"}</span>
        </div>
      </div>

      <div className="p-colunas">
        <div className="p-colunas__principal">
          <div className="p-card">
            <div className="p-secao__cab" style={{ paddingBottom: 14 }}>
              <p className="p-card__titulo">Últimas vendas recebidas da Greenn</p>
              {events.length > 0 && <span className="p-pill p-pill--ciano">Webhook ativo</span>}
            </div>
            {events.length === 0 ? (
              <p className="p-apoio" style={{ padding: "14px 0", borderTop: "1px solid var(--base-linha)" }}>
                Nenhum aviso recebido ainda. Depois de configurar o webhook, cada venda aprovada, reembolso ou chargeback aparece aqui.
              </p>
            ) : (
              <div className="p-tabela-wrap">
                <table className="p-tabela">
                  <thead>
                    <tr><th>ALUNO</th><th style={{ width: 170 }}>EVENTO</th><th style={{ width: 120 }}>ACESSO</th><th style={{ width: 110 }}>DATA</th></tr>
                  </thead>
                  <tbody>
                    {events.map((e) => {
                      const ev = evento(e.status, e.result);
                      return (
                        <tr key={e.id}>
                          <td>{e.email || "Sem e-mail"}</td>
                          <td><span className={`p-pill ${ev.cls}`}>{ev.label}</span></td>
                          <td>{acesso[e.result] ?? e.result}</td>
                          <td>{dataHora(e.receivedAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div className="p-btn-row" style={{ paddingTop: 16, borderTop: "1px solid var(--base-linha)" }}>
              <Link href="/admin/alunos#novo" className="p-btn p-btn--secundario"><Plus /> Liberar acesso manual</Link>
              <Link href="/admin/alunos" className="p-btn p-btn--secundario">Ver todos os alunos</Link>
            </div>
          </div>
        </div>
        <aside className="p-colunas__lateral">
          <div className="p-card">
            <p className="p-card__titulo p-card__titulo--pb">O que fazer agora</p>
            {tarefas.map((t) => (
              <Link key={t.label} href={t.href} className={`p-tarefa${t.feita ? " p-tarefa--feita" : ""}`}>
                <span className="p-tarefa__check">{t.feita && <Check />}</span>
                <span>{t.label}</span>
                <ChevronRight />
              </Link>
            ))}
          </div>
          <div className="p-card" style={{ gap: 10 }}>
            <p className="p-rotulo">PRÓXIMA LIVE</p>
            {next ? (
              <>
                <p className="p-grav__titulo">{next.title}</p>
                <p className="p-apoio" style={{ fontSize: 13 }}>{weekdayLabel(next.startsAt)}, {shortDate(next.startsAt)} · {hourLabel(next.startsAt)}</p>
              </>
            ) : (
              <p className="p-apoio" style={{ fontSize: 13 }}>Nenhuma live agendada.</p>
            )}
            <div className="p-btn-row" style={{ gap: 8 }}>
              {next && <Link href={`/admin/lives/${next.id}`} className="p-btn p-btn--secundario"><Pencil /> Editar</Link>}
              <Link href="/admin/lives" className="p-btn p-btn--tinta"><Plus /> Nova live</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
