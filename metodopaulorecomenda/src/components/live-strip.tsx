"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { toggleLiveReminder } from "@/app/actions";
import { liveDateParts } from "@/lib/course";
import type { LiveSession } from "@/lib/types";
import { ArrowUpRightIcon, BellFilledIcon, BellIcon, ChevronRightIcon } from "./icons";

/** Faixa larga da próxima live (ou da live acontecendo agora), logo abaixo do destaque do Início. */
export function LiveStrip({ live, upcoming, reminders }: { live: LiveSession | null; upcoming: LiveSession[]; reminders: string[] }) {
  const next = live ?? upcoming[0] ?? null;
  const [pending, start] = useTransition();
  const active = next ? reminders.includes(next.id) : false;
  const [optimistic, setOptimistic] = useOptimistic(active);

  if (!next) {
    return (
      <section className="live-strip live-strip--empty" aria-label="Lives">
        <p className="live-strip__kicker">Ao vivo</p>
        <p className="live-strip__title">Nenhuma live agendada por enquanto.</p>
        <Link href="/gravacoes" className="section-link">
          Ver gravações <ChevronRightIcon />
        </Link>
      </section>
    );
  }

  const d = liveDateParts(next.startsAt);
  return (
    <section className={`live-strip${live ? " live-strip--now" : ""}`} aria-label="Próxima live">
      <span className="date-pill date-pill--lg" aria-hidden="true">
        <b>{d.day}</b>
        <span>{d.month}</span>
      </span>
      <div className="live-strip__text">
        <p className="live-strip__kicker">{live ? <span className="badge-live">Ao vivo agora</span> : "Próxima live"}</p>
        <p className="live-strip__title">{next.title}</p>
        <p className="meta">
          Com {next.hostName} · {live ? "acontecendo agora" : `${d.weekday}, às ${d.time}`}
        </p>
      </div>
      <div className="live-strip__actions">
        {live && live.joinUrl ? (
          <a className="btn-primary" href={live.joinUrl} target="_blank" rel="noopener noreferrer">
            Entrar na live <span className="btn-primary__icon"><ArrowUpRightIcon /></span>
          </a>
        ) : live ? (
          <span className="btn-outline-grad" aria-disabled="true">Link em instantes</span>
        ) : (
          <button
            type="button"
            className="btn-outline-grad"
            aria-pressed={optimistic}
            disabled={pending}
            onClick={() =>
              start(async () => {
                setOptimistic(!optimistic);
                await toggleLiveReminder(next.id, active);
              })
            }
          >
            {optimistic ? <BellFilledIcon size={16} /> : <BellIcon size={16} />} {optimistic ? "Lembrete ativado" : "Me lembrar"}
          </button>
        )}
        <Link href="/ao-vivo" className="section-link">
          Todas as lives <ChevronRightIcon />
        </Link>
      </div>
    </section>
  );
}
