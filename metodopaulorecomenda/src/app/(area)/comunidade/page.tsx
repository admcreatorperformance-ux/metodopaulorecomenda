import Link from "next/link";
import { CircleAlert, MessageCircle, Users } from "@/components/p/icons";
import { CopyLink } from "@/components/p/copy-link";
import { BannerPagina } from "@/components/p/ui";
import { splitLives } from "@/lib/course";
import { loadAreaData } from "@/lib/data";
import { hourLabel, relativeWhen, shortDate, weekdayLabel } from "@/lib/plataforma";

export const metadata = { title: "Comunidade | Método Paulo Recomenda" };

const REGRAS = [
  "Respeito sempre. Sem ataques ou exposição de outros alunos.",
  "Nada de divulgação, venda ou links de afiliado de terceiros.",
  "Dúvida sobre uma aula? Diga o módulo e a aula para agilizar a resposta.",
  "Acesso e pagamento são tratados no suporte, não no grupo.",
];

export default async function ComunidadePage() {
  const data = await loadAreaData();
  const { upcoming, recordings, live } = splitLives(data.lives);
  const avisos: { titulo: string; quando: string; href: string }[] = [];
  if (live) avisos.push({ titulo: `Ao vivo agora: ${live.title}`, quando: "agora", href: "/ao-vivo" });
  for (const l of upcoming.slice(0, 2)) avisos.push({ titulo: `Live confirmada: ${l.title}, ${weekdayLabel(l.startsAt).toLowerCase()} às ${hourLabel(l.startsAt)}`, quando: shortDate(l.startsAt), href: "/ao-vivo" });
  if (recordings[0]) avisos.push({ titulo: `Nova gravação: ${recordings[0].title}`, quando: relativeWhen(recordings[0].startsAt), href: `/gravacoes/${recordings[0].id}` });

  return (
    <>
      <BannerPagina rotulo="COMUNIDADE" titulo="Sua turma no" destaque="WhatsApp" descricao="Avisos de aulas e lives, troca com outros alunos e acesso direto ao time do Paulo." />
      <div className="p-colunas">
        <div className="p-colunas__principal">
          <div className="p-card p-card--p28" style={{ gap: 18 }}>
            <div className="p-grupo__topo">
              <span className="p-grupo__icone"><MessageCircle /></span>
              <div>
                <p className="p-grupo__titulo">Grupo oficial do Método Paulo Recomenda</p>
                <p className="p-grupo__sub">{data.communityUrl ? "Grupo no WhatsApp" : "Link em breve"}</p>
              </div>
            </div>
            <p className="p-grupo__texto">
              É aqui que saem os avisos de aulas novas, o link das lives e as dicas rápidas do dia. Use também para trocar resultados com quem está na mesma fase que você.
            </p>
            {data.communityUrl ? (
              <div className="p-btn-row">
                <a href={data.communityUrl} target="_blank" rel="noopener noreferrer" className="p-btn p-btn--primario" style={{ letterSpacing: ".84px" }}>
                  <Users /> ENTRAR NO GRUPO
                </a>
                <CopyLink url={data.communityUrl} />
              </div>
            ) : (
              <p className="p-apoio">O link do grupo ainda não foi cadastrado. Assim que estiver pronto, o botão aparece aqui.</p>
            )}
          </div>
          <div className="p-card">
            <p className="p-card__titulo p-card__titulo--pb">Regras da comunidade</p>
            {REGRAS.map((r, i) => (
              <p key={i} className="p-regra"><b>{i + 1}</b>{r}</p>
            ))}
          </div>
        </div>
        <aside className="p-colunas__lateral">
          <div className="p-card">
            <p className="p-card__titulo p-card__titulo--pb">Avisos recentes</p>
            {avisos.length === 0 ? (
              <p className="p-apoio" style={{ padding: "14px 0", borderTop: "1px solid var(--base-linha)" }}>Sem avisos por enquanto.</p>
            ) : (
              avisos.map((a, i) => (
                <Link key={i} href={a.href} className="p-aviso-row">
                  <b>{a.titulo}</b>
                  <span className="p-apoio">{a.quando}</span>
                </Link>
              ))
            )}
          </div>
          {data.supportUrl && (
            <div className="p-card" style={{ gap: 16 }}>
              <span className="p-icone-box p-icone-box--sm"><CircleAlert /></span>
              <p className="p-card__titulo">Problema com acesso?</p>
              <p className="p-dica" style={{ display: "block" }}>Login, pagamento ou link que não chegou: fale direto com o suporte.</p>
              <a href={data.supportUrl} target="_blank" rel="noopener noreferrer" className="p-btn p-btn--secundario p-btn--full">
                <MessageCircle /> Falar com o suporte
              </a>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
