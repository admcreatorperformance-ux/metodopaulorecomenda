"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Award, Bell, History, House, LayoutGrid, LogIn, Radio, Search, Settings, SquarePlay, User, Users } from "@/components/p/icons";
import { LogoutDialog } from "./p/logout";
import { useDoneSteps } from "./p/onboarding";
import { Logo } from "./p/ui";

type NavItem = { href: string; label: string; icon: React.ReactNode; match: (p: string) => boolean; extra?: React.ReactNode };

const starts = (p: string, ...bases: string[]) => bases.some((b) => p === b || p.startsWith(`${b}/`));

export interface ShellProps {
  name: string;
  initials: string;
  avatarUrl: string | null;
  liveNow: boolean;
  /** Data curta da próxima live ("04/12"), mostrada quando não há live acontecendo. */
  nextLiveLabel: string | null;
  demo: boolean;
  isAdmin: boolean;
  /** Card lateral: onboarding no primeiro acesso, progresso do método depois. */
  card: { title: string; percent: number; cta: { label: string; href: string; external?: boolean } | null };
  /** No primeiro acesso, o percentual do card vem dos passos (alguns marcados no navegador). */
  onboarding: { userId: string; steps: string[]; serverDone: string[] } | null;
  children: React.ReactNode;
}

export function AppShell({ name, initials, avatarUrl, liveNow, nextLiveLabel, demo, isAdmin, card, onboarding, children }: ShellProps) {
  const pathname = usePathname() ?? "/";
  const [sair, setSair] = useState(false);
  const done = useDoneSteps(onboarding?.userId ?? "-", onboarding?.serverDone ?? []);
  const percent = onboarding ? Math.round((onboarding.steps.filter((s) => done.has(s)).length / Math.max(1, onboarding.steps.length)) * 100) : card.percent;

  const liveExtra = liveNow ? <span className="p-selo-vivo">AO VIVO</span> : nextLiveLabel ? <span className="p-selo-data">{nextLiveLabel}</span> : null;

  const groups: { title: string; items: NavItem[] }[] = [
    {
      title: "Estudar",
      items: [
        { href: "/", label: "Início", icon: <House />, match: (p) => p === "/" },
        { href: "/modulos", label: "Módulos", icon: <LayoutGrid />, match: (p) => starts(p, "/modulos", "/aula") },
        { href: "/historico", label: "Histórico", icon: <History />, match: (p) => starts(p, "/historico") },
        { href: "/certificado", label: "Certificado", icon: <Award />, match: (p) => starts(p, "/certificado") },
      ],
    },
    {
      title: "Ao vivo",
      items: [
        { href: "/ao-vivo", label: "Lives", icon: <Radio />, match: (p) => starts(p, "/ao-vivo"), extra: liveExtra },
        { href: "/gravacoes", label: "Gravações", icon: <SquarePlay />, match: (p) => starts(p, "/gravacoes") },
        { href: "/comunidade", label: "Comunidade", icon: <Users />, match: (p) => starts(p, "/comunidade") },
      ],
    },
    {
      title: "Conta",
      items: [
        { href: "/perfil", label: "Meu perfil", icon: <User />, match: (p) => starts(p, "/perfil") },
        ...(isAdmin ? [{ href: "/admin", label: "Painel admin", icon: <Settings />, match: (p: string) => starts(p, "/admin") }] : []),
      ],
    },
  ];

  const tabs = [
    { href: "/", label: "Início", icon: <House />, match: (p: string) => p === "/" },
    { href: "/modulos", label: "Módulos", icon: <LayoutGrid />, match: (p: string) => starts(p, "/modulos", "/aula") },
    { href: "/ao-vivo", label: "Ao vivo", icon: <Radio />, match: (p: string) => starts(p, "/ao-vivo", "/gravacoes"), selo: liveNow ? "AO VIVO" : nextLiveLabel },
    { href: "/comunidade", label: "Comunidade", icon: <Users />, match: (p: string) => starts(p, "/comunidade") },
    { href: "/perfil", label: "Perfil", icon: <User />, match: (p: string) => starts(p, "/perfil", "/historico", "/certificado", "/admin") },
  ];

  const avatar = (
    <Link href="/perfil" className="p-avatar" aria-label={`Meu perfil: ${name}`}>
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt="" />
      ) : (
        <span>{initials}</span>
      )}
    </Link>
  );
  const notif = (
    <Link href="/ao-vivo" className="p-notif" aria-label={liveNow ? "Notificações: tem live agora" : "Notificações"}>
      <Bell />
      {liveNow && <span className="p-notif__dot" />}
    </Link>
  );

  return (
    <div className="p-app modo-claro">
      {/* Celular: header preto */}
      <header className="p-header modo-escuro">
        <Link href="/" aria-label="Início">
          <Logo />
        </Link>
        <div className="p-acoes">
          {notif}
          {avatar}
        </div>
      </header>

      <div className="p-shell">
        <aside className="p-sidebar modo-escuro" aria-label="Navegação da área de membros">
          <Link href="/" aria-label="Início">
            <Logo />
          </Link>
          {groups.map((g) => (
            <nav key={g.title} aria-label={g.title} style={{ display: "contents" }}>
              <p className="p-nav-group">{g.title}</p>
              {g.items.map((it) => (
                <Link key={it.href} href={it.href} className="p-nav" aria-current={it.match(pathname) ? "page" : undefined}>
                  {it.icon}
                  <span className="p-nav__label">{it.label}</span>
                  {it.extra}
                </Link>
              ))}
            </nav>
          ))}
          <div className="p-sidebar__espaco" />
          <div className="p-progresso">
            <p className="p-progresso__titulo">{card.title}</p>
            <div className="p-progresso__barra">
              <div className="p-progresso__trilho" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={card.title}>
                <i style={{ width: `${percent}%` }} />
              </div>
              <span className="p-progresso__pct">{percent}%</span>
            </div>
            {card.cta &&
              (card.cta.external ? (
                <a className="p-progresso__btn" href={card.cta.href} target="_blank" rel="noopener noreferrer">
                  {card.cta.label}
                </a>
              ) : (
                <Link className="p-progresso__btn" href={card.cta.href}>
                  {card.cta.label}
                </Link>
              ))}
          </div>
          <div className="p-sidebar__respiro" />
          {!demo && (
            <button type="button" className="p-nav p-nav--sair" onClick={() => setSair(true)}>
              <LogIn />
              <span className="p-nav__label">Sair</span>
            </button>
          )}
        </aside>

        <div className="p-main">
          <div className="p-topbar">
            <form action="/busca" className="p-busca" role="search">
              <Search />
              <label htmlFor="busca-topo" className="sr-only">Buscar aulas</label>
              <input id="busca-topo" name="q" type="search" placeholder="Buscar aulas, módulos e materiais" autoComplete="off" />
            </form>
            <div className="p-acoes">
              {notif}
              {avatar}
            </div>
          </div>
          {children}
        </div>
      </div>

      {/* Celular: barra inferior */}
      <nav className="p-tabbar" aria-label="Navegação principal">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href} className="p-tab" aria-current={t.match(pathname) ? "page" : undefined}>
            <span className="p-tab__icone">{t.icon}</span>
            {t.label}
            {t.selo && <span className={`p-tab__selo${liveNow ? " p-tab__selo--vivo" : ""}`}>{t.selo}</span>}
          </Link>
        ))}
      </nav>

      <LogoutDialog open={sair} onClose={() => setSair(false)} />
    </div>
  );
}
