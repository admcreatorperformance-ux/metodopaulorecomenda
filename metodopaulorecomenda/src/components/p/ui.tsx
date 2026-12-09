import Link from "next/link";
import { Check, Lock, Play } from "@/components/p/icons";

/** Faixa sinal da marca (asset do Figma). Tamanho e posição vêm do CSS de cada componente. */
export function Faixa({ className = "" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`p-faixa ${className}`} src="/figma/faixa.svg" alt="" aria-hidden="true" />;
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`p-logo ${className}`} aria-label="Método Paulo Recomenda">
      <span className="p-logo__top">MÉTODO</span>
      <span className="p-logo__main">
        PAULO <span>RECOMENDA</span>
      </span>
    </div>
  );
}

/** Banner · Página (modo Escuro). */
export function BannerPagina({ rotulo, titulo, destaque, descricao }: { rotulo: string; titulo: string; destaque: string; descricao: string }) {
  return (
    <section className="p-banner modo-escuro">
      <Faixa />
      <p className="p-banner__rotulo">{rotulo}</p>
      <h1 className="p-banner__titulo">
        <span>{titulo}</span> <strong>{destaque}</strong>
      </h1>
      <p className="p-banner__desc">{descricao}</p>
    </section>
  );
}

export function Barra({ percent, label }: { percent: number; label?: string }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div className="p-barra" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <i style={{ width: `${p}%` }} />
    </div>
  );
}

export function BarraPct({ percent, label }: { percent: number; label?: string }) {
  return (
    <div className="p-barra-pct">
      <Barra percent={percent} label={label} />
      <b>{Math.round(percent)}%</b>
    </div>
  );
}

export type PilarInfo = {
  id: string;
  slug: string;
  numero: string;
  titulo: string;
  descricao: string;
  capa?: string | null;
  meta: string;
  percent: number;
  bloqueado: boolean;
};

/** Card · Pilar (Liberado / Bloqueado). */
export function CardPilar({ p }: { p: PilarInfo }) {
  const inner = (
    <>
      <div className={p.capa ? "p-pilar__capa p-pilar__capa--foto" : "p-pilar__capa"}>
        {p.capa ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="p-pilar__img" src={p.capa} alt="" />
        ) : (
          <span className="p-pilar__num" aria-hidden="true">{p.numero}</span>
        )}
        <Faixa />
        <span className="p-status">
          {p.bloqueado ? <Lock /> : <Check />}
          {p.bloqueado ? "Bloqueado" : "Liberado"}
        </span>
      </div>
      <div className="p-pilar__corpo">
        <p className="p-rotulo">MÓDULO {p.numero}</p>
        <h3 className="p-pilar__titulo">{p.titulo}</h3>
        {p.descricao && <p className="p-pilar__desc">{p.descricao}</p>}
        <div className="p-pilar__rodape">
          <p className="p-pilar__meta">{p.meta}</p>
          {p.bloqueado ? <p className="p-apoio">Libera ao concluir o módulo anterior</p> : <BarraPct percent={p.percent} label={`Progresso no módulo ${p.numero}`} />}
        </div>
      </div>
    </>
  );
  if (p.bloqueado) {
    return (
      <div className="p-pilar p-pilar--bloq" aria-disabled="true">
        {inner}
      </div>
    );
  }
  return (
    <Link href={`/modulos/${p.slug}`} className="p-pilar">
      {inner}
    </Link>
  );
}

/** Linha de módulo (lista do celular). */
export function LinhaModulo({ p }: { p: PilarInfo }) {
  const inner = (
    <>
      <div className={p.capa ? "p-mod-row__capa p-mod-row__capa--foto" : "p-mod-row__capa"} aria-hidden="true">
        {p.capa ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="p-mod-row__img" src={p.capa} alt="" />
        ) : (
          <>
            <Faixa />
            <span>{p.numero}</span>
          </>
        )}
      </div>
      <div className="p-mod-row__txt">
        <p className="p-rotulo">MÓDULO {p.numero}</p>
        <p className="p-mod-row__titulo">{p.titulo}</p>
        <p className="p-apoio">{p.meta}</p>
        {!p.bloqueado && <BarraPct percent={p.percent} />}
      </div>
      {p.bloqueado ? <Lock aria-label="Bloqueado" /> : <ChevronIcon />}
    </>
  );
  return p.bloqueado ? (
    <div className="p-mod-row p-mod-row--bloq">{inner}</div>
  ) : (
    <Link href={`/modulos/${p.slug}`} className="p-mod-row">
      {inner}
    </Link>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

/** Card · Aula em andamento. */
export function CardAula({ href, modulo, titulo, meta, percent, thumb }: { href: string; modulo: string; titulo: string; meta: string; percent: number; thumb?: string | null }) {
  return (
    <Link href={href} className="p-aula">
      <div className="p-aula__thumb">
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="p-aula__img" src={thumb} alt="" />
        ) : (
          <>
            <Faixa />
            <span className="p-rotulo">{modulo}</span>
          </>
        )}
        <span className="p-play" aria-hidden="true">
          <Play />
        </span>
        <span className="p-aula__trilho">
          <i style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
        </span>
      </div>
      <div className="p-aula__info">
        <p className="p-aula__titulo">{titulo}</p>
        <p className="p-apoio">{meta}</p>
      </div>
    </Link>
  );
}

/** Card · Gravação. */
export function CardGravacao({ href, categoria, titulo, meta, duracao, thumb }: { href: string; categoria: string; titulo: string; meta: string; duracao?: string | null; thumb?: string | null }) {
  return (
    <Link href={href} className="p-grav">
      <div className="p-grav__thumb">
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="p-grav__img" src={thumb} alt="" />
        ) : (
          <Faixa />
        )}
        <span className="p-grav__play" aria-hidden="true">
          <Play />
        </span>
        {duracao && <span className="p-grav__dur">{duracao}</span>}
      </div>
      <div className="p-grav__info">
        <p className="p-rotulo">{categoria}</p>
        <p className="p-grav__titulo">{titulo}</p>
        <p className="p-apoio">{meta}</p>
      </div>
    </Link>
  );
}

export function ThumbMini() {
  return (
    <span className="p-thumb-mini" aria-hidden="true">
      <Faixa />
      <span className="p-thumb-mini__play">
        <Play />
      </span>
    </span>
  );
}
