import Link from "next/link";
import { Check, ChevronLeft, Play } from "@/components/p/icons";
import { BannerPagina, ThumbMini } from "@/components/p/ui";
import { currentLesson, pad2 } from "@/lib/course";
import { loadAreaData } from "@/lib/data";
import { historyGroup, relativeWhen, weekActivity } from "@/lib/plataforma";

export const metadata = { title: "Histórico | Método Paulo Recomenda" };

export default async function HistoricoPage() {
  const data = await loadAreaData();
  const now = new Date();
  const rows = data.modules
    .flatMap((m) => m.lessons.map((l) => ({ m, l, p: data.progress[l.id] })))
    .filter((r) => r.p)
    .sort((a, b) => b.p!.updatedAt.localeCompare(a.p!.updatedAt));

  const semana = rows.filter((r) => now.getTime() - new Date(r.p!.updatedAt).getTime() < 7 * 86_400_000);
  const minutos = Math.round(semana.reduce((s, r) => s + (r.l.durationSeconds ?? 0), 0) / 60);
  const tempo = minutos >= 60 ? `${Math.floor(minutos / 60)}h ${pad2(minutos % 60)}` : `${minutos} min`;
  const { days, streak } = weekActivity(rows.map((r) => r.p!.updatedAt), now);
  const proxima = currentLesson(data);
  const proxMod = proxima ? data.modules.find((m) => m.id === proxima.moduleId) : null;

  const grupos: { nome: string; itens: typeof rows }[] = [];
  for (const r of rows) {
    const g = historyGroup(r.p!.updatedAt, now);
    const last = grupos[grupos.length - 1];
    if (last?.nome === g) last.itens.push(r);
    else grupos.push({ nome: g, itens: [r] });
  }

  return (
    <>
      <Link href="/perfil" className="p-voltar">
        <span><ChevronLeft /></span> Perfil
      </Link>
      <BannerPagina rotulo="SEU HISTÓRICO" titulo="Tudo que você já" destaque="assistiu" descricao="Retome de onde parou e acompanhe tudo que você já concluiu." />

      <div className="p-card p-stats-mob">
        <div><b>{semana.length}</b><span>aulas</span></div>
        <div><b>{tempo}</b><span>de estudo</span></div>
        <div><b>{streak} {streak === 1 ? "dia" : "dias"}</b><span>seguidos</span></div>
      </div>

      <div className="p-colunas">
        <div className="p-colunas__principal">
          <div className="p-card">
            {rows.length === 0 ? (
              <div className="p-vazio">
                <p style={{ marginBottom: 16 }}>Você ainda não abriu nenhuma aula.</p>
                <Link href="/modulos" className="p-btn p-btn--primario">Começar pelos módulos</Link>
              </div>
            ) : (
              grupos.map((g) => (
                <div key={g.nome}>
                  <p className="p-hist__grupo">{g.nome}</p>
                  {g.itens.map(({ m, l, p }) => (
                    <Link key={l.id} href={`/aula/${l.id}`} className="p-hist__item">
                      <ThumbMini />
                      <span className="p-hist__txt">
                        <span className="p-hist__titulo">{l.title}</span>
                        <span className="p-hist__meta">Módulo {pad2(m.position)} · Aula {l.position}</span>
                        <span className="p-hist__status">
                          {p!.completedAt ? (
                            <span className="p-concluida"><Check /> Concluída</span>
                          ) : (
                            <span className="p-andamento">Em andamento</span>
                          )}
                        </span>
                      </span>
                      <span className="p-hist__acao">
                        <span className="p-apoio">{relativeWhen(p!.updatedAt, now)}</span>
                        <span className="p-btn p-btn--secundario">{p!.completedAt ? "Rever" : "Continuar"}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>

        <aside className="p-colunas__lateral p-hist__lateral">
          <div className="p-card" style={{ gap: 16 }}>
            <p className="p-card__titulo">Esta semana</p>
            <div className="p-numeros">
              <div><b>{semana.length}</b><span>{semana.length === 1 ? "aula assistida" : "aulas assistidas"}</span></div>
              <div><b>{tempo}</b><span>de estudo</span></div>
            </div>
            <div className="p-seq">
              <p className="p-seq__titulo">Sequência de {streak} {streak === 1 ? "dia" : "dias"}</p>
              <div className="p-seq__dias">
                {days.map((d, i) => (
                  <span key={i} className={`p-seq__dia${d.on ? " p-seq__dia--on" : ""}`}><i />{d.label}</span>
                ))}
              </div>
            </div>
          </div>
          {proxima && proxMod && (
            <div className="p-card" style={{ gap: 16 }}>
              <p className="p-rotulo">PRÓXIMO PASSO</p>
              <p className="p-grav__titulo">{proxima.title}</p>
              <p className="p-hist__meta">Módulo {pad2(proxMod.position)} · Aula {proxima.position}</p>
              <Link href={`/aula/${proxima.id}`} className="p-btn p-btn--primario p-btn--full">
                <Play fill="currentColor" /> {data.progress[proxima.id] ? "Continuar aula" : "Assistir aula"}
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
