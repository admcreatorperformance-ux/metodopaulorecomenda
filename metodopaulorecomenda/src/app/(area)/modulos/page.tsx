import Link from "next/link";
import { ArrowUpRight, List, Play } from "@/components/p/icons";
import { BannerPagina, Barra, CardPilar, Faixa, LinhaModulo } from "@/components/p/ui";
import { currentLesson, pad2 } from "@/lib/course";
import { loadAreaData } from "@/lib/data";
import { courseCompletion } from "@/lib/extras";
import { doneModules, pilares } from "@/lib/plataforma";

export const metadata = { title: "Módulos | Método Paulo Recomenda" };

export default async function ModulosPage() {
  const data = await loadAreaData();
  const lista = pilares(data);

  if (lista.length === 0) {
    return (
      <>
        <BannerPagina rotulo="SUA TRILHA NO MÉTODO" titulo="Os pilares da" destaque="sua operação" descricao="Os módulos ainda não foram publicados. Assim que estiverem no ar, aparecem aqui." />
        <div className="p-card p-vazio">Nenhum módulo publicado ainda.</div>
      </>
    );
  }

  const { total, done } = courseCompletion(data);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const lesson = currentLesson(data);
  const mod = lesson ? data.modules.find((m) => m.id === lesson.moduleId)! : data.modules[0];
  const nMods = doneModules(data);
  const legenda = `${nMods} de ${lista.length} módulos concluídos`;
  const cta = lesson ? `/aula/${lesson.id}` : `/modulos/${mod.slug}`;
  const ctaLabel = `${Object.keys(data.progress).length ? "Continuar" : "Começar"} módulo ${pad2(mod.position)}`;

  return (
    <>
      <section className="p-hero p-hero--trilha modo-escuro">
        <Faixa />
        <div className="p-hero__texto">
          <p className="p-hero__rotulo">SUA TRILHA NO MÉTODO</p>
          <h1 className="p-hero__titulo">
            Os {lista.length} pilares da <strong>sua operação</strong>
          </h1>
          <p className="p-hero__desc" style={{ maxWidth: 620 }}>
            Siga na ordem. Cada módulo prepara o próximo e é liberado quando você conclui o anterior.
          </p>
          <div className="p-trilha">
            <div className="p-trilha__legenda">
              <span>{legenda}</span>
              <b>{pct}%</b>
            </div>
            <div className="p-barra">
              <i style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="p-hero__botoes">
            <Link href={cta} className="p-cta">
              {ctaLabel.toUpperCase()}
              <span className="p-cta__seta"><ArrowUpRight /></span>
            </Link>
            <Link href={`/modulos/${mod.slug}`} className="p-btn--contorno">
              <List style={{ width: 18, height: 18 }} /> Ver aulas do módulo
            </Link>
          </div>
        </div>
      </section>

      <div className="p-card p-trilha-mob">
        <div className="p-trilha__legenda">
          <span>{legenda}</span>
          <b>{pct}%</b>
        </div>
        <Barra percent={pct} label="Progresso no método" />
        <Link href={cta} className="p-btn p-btn--primario p-btn--full">
          <Play fill="currentColor" /> {ctaLabel}
        </Link>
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
    </>
  );
}
