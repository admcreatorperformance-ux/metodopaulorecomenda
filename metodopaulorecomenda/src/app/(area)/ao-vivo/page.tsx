import Link from "next/link";
import { ArrowUpRight, Calendar, Clock, MessageCircle, Play, SquarePlay } from "@/components/p/icons";
import { AoVivoSegmento } from "@/components/p/ao-vivo-seg";
import { ReminderButton } from "@/components/p/reminder";
import { BannerPagina, Faixa } from "@/components/p/ui";
import { splitLives } from "@/lib/course";
import { loadAreaData } from "@/lib/data";
import { calendarUrl, countdown, dayMonth, hourLabel, shortDate, weekdayLabel } from "@/lib/plataforma";

export const metadata = { title: "Lives | Método Paulo Recomenda" };

export default async function AoVivoPage() {
  const data = await loadAreaData();
  const { live, upcoming, recordings } = splitLives(data.lives);
  const destaque = live ?? upcoming[0] ?? null;
  const agenda = live ? upcoming : upcoming.slice(1);
  const ultima = recordings[0] ?? null;
  const cd = destaque && !live ? countdown(destaque.startsAt) : null;

  return (
    <>
      <BannerPagina rotulo="AO VIVO" titulo="Lives com o" destaque="Paulo" descricao="Toda semana tem live para tirar dúvidas, analisar perfis e mostrar a operação na prática." />
      <AoVivoSegmento atual="proximas" />

      {destaque ? (
        <section className="p-proxima" aria-labelledby="proxima-live">
          <Faixa />
          <div className="p-proxima__txt">
            <span className="p-proxima__selo">
              <Calendar /> {live ? "AO VIVO AGORA" : "PRÓXIMA LIVE"}
            </span>
            <h2 id="proxima-live" className="p-proxima__titulo">{destaque.title}</h2>
            <p className="p-proxima__meta">
              {weekdayLabel(destaque.startsAt)}, {shortDate(destaque.startsAt)} · {hourLabel(destaque.startsAt)} · ao vivo aqui na plataforma
            </p>
            {cd && (
              <div className="p-contagem" aria-label="Contagem regressiva">
                <div><b>{cd.dias}</b><span>dias</span></div>
                <div><b>{cd.horas}</b><span>horas</span></div>
                <div><b>{cd.min}</b><span>min</span></div>
              </div>
            )}
          </div>
          <div className="p-proxima__botoes">
            {live ? (
              live.joinUrl ? (
                <a href={live.joinUrl} target="_blank" rel="noopener noreferrer" className="p-btn p-btn--branco">
                  <Play fill="currentColor" /> ENTRAR NA LIVE
                </a>
              ) : (
                <span className="p-btn p-btn--branco">Link em instantes</span>
              )
            ) : (
              <>
                <a href={calendarUrl(destaque)} target="_blank" rel="noopener noreferrer" className="p-btn p-btn--branco">
                  <Calendar /> ADICIONAR À AGENDA
                </a>
                <ReminderButton liveId={destaque.id} active={data.reminders.includes(destaque.id)} variant="vidro" ativoLabel="Lembrete ativo" inativoLabel="Ativar lembrete" />
              </>
            )}
          </div>
        </section>
      ) : (
        <div className="p-card p-vazio">Nenhuma live agendada no momento. Assim que o Paulo marcar a próxima, ela aparece aqui.</div>
      )}

      <div className="p-colunas">
        <div className="p-colunas__principal">
          <div className="p-card">
            <div className="p-agenda__topo">
              <p className="p-card__titulo">Agenda das próximas lives</p>
              <p className="p-apoio">Horário de Brasília</p>
            </div>
            {agenda.length === 0 ? (
              <p className="p-apoio" style={{ padding: "16px 0", borderTop: "1px solid var(--base-linha)" }}>Sem outras lives agendadas por enquanto.</p>
            ) : (
              agenda.map((l, i) => {
                const { day, month } = dayMonth(l.startsAt);
                return (
                  <div key={l.id} className="p-agenda__row">
                    <span className={`p-data${i === 0 ? " p-data--destaque" : ""}`}>
                      <b>{day}</b>
                      <span>{month}</span>
                    </span>
                    <span className="p-agenda__txt">
                      <b>{l.title}</b>
                      <span>{weekdayLabel(l.startsAt)} · {hourLabel(l.startsAt)}</span>
                    </span>
                    <ReminderButton liveId={l.id} active={data.reminders.includes(l.id)} />
                  </div>
                );
              })
            )}
          </div>
        </div>
        <aside className="p-colunas__lateral">
          {ultima && (
            <div className="p-card" style={{ gap: 16 }}>
              <p className="p-rotulo">ÚLTIMA LIVE</p>
              <Link href={`/gravacoes/${ultima.id}`} className="p-ultima__thumb" aria-label={`Assistir ${ultima.title}`}>
                <Faixa />
                <span className="p-ultima__play"><Play /></span>
              </Link>
              <p className="p-agenda__txt"><b>{ultima.title}</b></p>
              <p className="p-apoio">{shortDate(ultima.startsAt)}</p>
              <Link href={`/gravacoes/${ultima.id}`} className="p-link">Assistir gravação <ArrowUpRight /></Link>
            </div>
          )}
          <div className="p-card" style={{ gap: 16 }}>
            <p className="p-card__titulo">Como participar</p>
            <p className="p-dica"><Clock /> O botão de entrar aparece aqui quando a live começar.</p>
            <p className="p-dica"><MessageCircle /> Mande sua pergunta pelo chat durante a live.</p>
            <p className="p-dica"><SquarePlay /> Depois da live, a gravação fica em Gravações.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
