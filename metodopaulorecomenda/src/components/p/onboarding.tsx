"use client";

import { useSyncExternalStore } from "react";

/**
 * Passos do primeiro acesso que só o navegador sabe (assistiu ao recado, abriu a comunidade).
 * Guardados no localStorage por aluno; o passo do nome vem do servidor.
 */
const listeners = new Set<() => void>();
const keyFor = (userId: string) => `mpr:onboarding:${userId}`;

function read(userId: string): string {
  try {
    return localStorage.getItem(keyFor(userId)) ?? "";
  } catch {
    return "";
  }
}

export function markStep(userId: string, step: string) {
  try {
    const cur = new Set(read(userId).split(",").filter(Boolean));
    cur.add(step);
    localStorage.setItem(keyFor(userId), [...cur].join(","));
  } catch {
    /* navegador sem storage: segue sem marcar */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useDoneSteps(userId: string, serverDone: string[]) {
  const raw = useSyncExternalStore(subscribe, () => read(userId), () => "");
  return new Set([...serverDone, ...raw.split(",").filter(Boolean)]);
}

/** Link/âncora que marca o passo ao clicar. */
export function StepLink({ userId, step, href, external, className, children }: { userId: string; step: string; href: string; external?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className={className}
      onClick={() => markStep(userId, step)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

/** Contador "N de 3 passos concluídos". */
export function StepsCount({ userId, steps, serverDone, short }: { userId: string; steps: string[]; serverDone: string[]; short?: boolean }) {
  const done = useDoneSteps(userId, serverDone);
  const n = steps.filter((s) => done.has(s)).length;
  return <>{short ? `${n} de ${steps.length}` : `${n} de ${steps.length} ${steps.length === 1 ? "passo concluído" : "passos concluídos"}`}</>;
}

/** Marca de concluído no card do passo (troca a classe do card). */
export function StepCard({ userId, step, serverDone, className, children }: { userId: string; step: string; serverDone: string[]; className: string; children: React.ReactNode }) {
  const done = useDoneSteps(userId, serverDone);
  return <div className={`${className}${done.has(step) ? " p-passo--feito" : ""}`}>{children}</div>;
}
