import Link from "next/link";
import { ArrowUpRight, ChevronRight, Clock, List, Play } from "@/components/p/icons";
import { StepCard, StepLink, StepsCount } from "@/components/p/onboarding";
import { CardAula, CardPilar, Faixa, LinhaModulo } from "@/components/p/ui";
import { Award, Users } from "@/components/p/icons";
import { continueWatching, currentLesson, moduleProgress, pad2 } from "@/lib/course";
import { loadAreaData } from "@/lib/data";
import { onboardingSteps } from "@/lib/onboarding";
import { durationLabel, pilares } from "@/lib/plataforma";

const stepIcon = { recado: <Play />, nome: <Award />, comunidade: <Users /> } as const;

function HeroFoto() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="p-hero__foto" src="/figma/paulo-hero.webp" alt="" aria-hidden="true" />;
}

export default async function InicioPage() {
  const data = await loadAreaData();
  const firstName = data.viewer.fullName.trim().split(/\s+/)[0] || "você";

  /* ------------------------------------------------ Primeiro acesso: nenhum módulo publicado */
  if (data.modules.length === 0) {
    const steps = onboardingSteps(data);
    const serverDone = steps.filter((s) => s.serverDone).map((s) => s.key);
    const userId = data.viewer.id;
    return (
      <>
        <section className="p-hero p-hero--inicio modo-escuro">
          <Faixa />
          <HeroFoto />
          <div className="p-hero__texto">
            <span className="p-chip">Primeiro acesso</span>
            <p className="p-hero__rotulo">BOAS-VINDAS AO MÉTODO</p>
            <h1 className="p-hero__titulo">
              Que bom ter
              <br />
              você <strong>por aqui</strong>
            </h1>
            <p className="p-hero__desc">
              As aulas estão a caminho. Enquanto os módulos são publicados, siga {steps.length === 1 ? "o passo abaixo" : `os ${steps.length} passos abaixo`} e chegue pronto para a primeira aula.
            </p>
            <div className="p-hero__botoes">
              {data.communityUrl ? (
                <StepLink userId={userId} step="comunidade" href={data.communityUrl} external className="p-cta">
                  ENTRAR NA COMUNIDADE
                  <span className="p-cta__seta"><ArrowUpRight /></span>
                </StepLink>
              ) : (
                <Link href="/perfil" className="p-cta">
                  CONFIRMAR MEU NOME
                  <span className="p-cta__seta"><ArrowUpRight /></span>
                </Link>
              )}
              {data.welcomeVideoUrl && (
                <StepLink userId={userId} step="recado" href="/boas-vindas" className="p-btn--contorno">
                  <Play fill="currentColor" /> Assistir boas-vindas
                </StepLink>
              )}
            </div>
          </div>
        </section>

        <section className="p-secao" aria-labelledby="comece">
          <div className="p-secao__cab">
            <h2 id="comece" className="p-secao__titulo">
              Comece por <em>aqui</em>
            </h2>
            <p className="p-secao__meta">
              <StepsCount userId={userId} steps={steps.map((s) => s.key)} serverDone={serverDone} />
            </p>
          </div>
          <div className="p-passos">
            {steps.map((s, i) => (
              <StepCard key={s.key} userId={userId} step={s.key} serverDone={serverDone} className="p-passo">
                <div className="p-passo__topo">
                  <span className="p-icone-box">{stepIcon[s.key]}</span>
                  <span className="p-passo__num">Passo {i + 1}</span>
                </div>
                <div className="p-passo__corpo">
                  <p className="p-passo__titulo">{s.titulo}</p>
                  <p className="p-passo__desc">{s.desc}</p>
                  <StepLink userId={userId} step={s.key} href={s.href} external={s.external} className="p-link">
                    {s.link} <ArrowUpRight />
                  </StepLink>
                </div>
              </StepCard>
            ))}
          </div>
          <div className="p-aviso">
            <span className="p-aviso__icone"><Clock /></span>
            <div className="p-aviso__txt">
              <b>As aulas estão a caminho</b>
              <span>Os módulos ainda não foram publicados. Assim que estiverem no ar, aparecem aqui e você recebe um aviso.</span>
            </div>
            <Link href="/modulos" className="p-btn p-btn--secundario">
              <ChevronRight /> Ver os módulos
            </Link>
          </div>
        </section>
      </>
    );
  }

  /* ------------------------------------------------ Com conteúdo */
  const lesson = currentLesson(data);
  const mod = lesson ? data.modules.find((m) => m.id === lesson.moduleId)! : data.modules[0];
  const modPct = moduleProgress(mod, data.progress).percent;
  const started = Object.keys(data.progress).length > 0;
  const lista = pilares(data);
  const bloqueados = new Set(lista.filter((p) => p.bloqueado).map((p) => p.id));
  const watching = continueWatching(data, 12).filter((l) => !bloqueados.has(l.moduleId)).slice(0, 4);

  return (
    <>
      <section className="p-hero p-hero--inicio modo-escuro">
        <Faixa />
        <HeroFoto />
        <div className="p-hero__texto">
          <span className="p-chip">{started ? "Continue de onde parou" : "Comece pela primeira aula"}</span>
          <p className="p-hero__rotulo">
            MÓDULO {pad2(mod.position)}
            {lesson ? ` · AULA ${pad2(lesson.position)}` : ""}
          </p>
          <h1 className="p-hero__titulo">
            {started ? "Bom te ver," : "Bem-vindo,"}
            <br />
            <strong>{firstName}</strong>
          </h1>
          <p className="p-hero__desc">{lesson ? lesson.title : mod.title}</p>
          <div className="p-trilha">
            <div className="p-trilha__legenda">
              <span>Seu progresso no módulo</span>
              <b>{modPct}%</b>
            </div>
            <div className="p-barra" style={{ background: "rgba(255,255,255,.1)" }}>
              <i style={{ width: `${modPct}%` }} />
            </div>
          </div>
          <div className="p-hero__botoes">
            <Link href={lesson ? `/aula/${lesson.id}` : `/modulos/${mod.slug}`} className="p-cta">
              {started ? "CONTINUAR AULA" : "COMEÇAR AGORA"}
              <span className="p-cta__seta"><ArrowUpRight /></span>
            </Link>
            <Link href={`/modulos/${mod.slug}`} className="p-btn--contorno">
              <List /> Ver aulas do módulo
            </Link>
          </div>
        </div>
      </section>

      {watching.length > 0 && (
        <section className="p-secao" aria-labelledby="continue">
          <div className="p-secao__cab">
            <h2 id="continue" className="p-secao__titulo">
              Continue <em>assistindo</em>
            </h2>
            <Link href="/historico" className="p-secao__meta">Ver histórico</Link>
          </div>
          <div className="p-grade-aulas">
            {watching.map((l) => {
              const m = data.modules.find((x) => x.id === l.moduleId)!;
              const p = data.progress[l.id];
              const dur = durationLabel(l.durationSeconds);
              return (
                <CardAula
                  key={l.id}
                  href={`/aula/${l.id}`}
                  modulo={`MÓDULO ${pad2(m.position)}`}
                  titulo={l.title}
                  meta={`Aula ${l.position} de ${m.lessons.length}${dur ? ` · ${dur}` : ""}`}
                  percent={p?.completedAt ? 100 : 0}
                  thumb={l.thumbnailUrl}
                />
              );
            })}
          </div>
        </section>
      )}

      <section className="p-secao" aria-labelledby="pilares">
        <div className="p-secao__cab">
          <h2 id="pilares" className="p-secao__titulo">
            Os {lista.length} pilares da sua <em>operação</em>
          </h2>
          <Link href="/modulos" className="p-secao__meta">Ver todos</Link>
        </div>
        <div className="p-grade-pilares p-grade-pilares--mob-lista">
          {lista.map((p) => (
            <CardPilar key={p.id} p={p} />
          ))}
        </div>
        <div className="p-mod-lista">
          {lista.map((p) => (
            <LinhaModulo key={p.id} p={p} />
          ))}
        </div>
      </section>
    </>
  );
}
