import { moduleProgress, pad2 } from "./course";
import { VISITANTE_ID, type AreaData, type LiveSession, type Module, type Role } from "./types";

const TZ = "America/Sao_Paulo";

export const isTeam = (role: Role) => role === "admin" || role === "mentor" || role === "moderador";

/** Minutos somados das aulas (só as que têm duração cadastrada). */
export function totalMinutes(mod: Module) {
  const secs = mod.lessons.reduce((s, l) => s + (l.durationSeconds ?? 0), 0);
  return Math.round(secs / 60);
}

export function moduleMeta(mod: Module) {
  const n = mod.lessons.length;
  const min = totalMinutes(mod);
  return `${n} ${n === 1 ? "aula" : "aulas"}${min ? ` · ${min} min` : ""}`;
}

/**
 * Bloqueio sequencial: um módulo só libera quando o anterior está 100% concluído.
 * Equipe (admin, mentor, moderação) vê tudo liberado.
 */
export function lockedModuleIds(data: AreaData): Set<string> {
  const locked = new Set<string>();
  // Equipe vê tudo liberado (na demonstração, mostra o bloqueio como o aluno vê).
  if (isTeam(data.viewer.role) && data.viewer.id !== "demo") return locked;
  // Acesso livre: o visitante não tem progresso, então vê todos os módulos abertos.
  if (data.viewer.id === VISITANTE_ID) return locked;
  for (let i = 1; i < data.modules.length; i++) {
    const prev = data.modules[i - 1];
    const prevDone = locked.has(prev.id) ? false : moduleProgress(prev, data.progress).percent === 100 || prev.lessons.length === 0;
    if (!prevDone) locked.add(data.modules[i].id);
  }
  return locked;
}

export function pilares(data: AreaData) {
  const locked = lockedModuleIds(data);
  return data.modules.map((m) => ({
    id: m.id,
    slug: m.slug,
    numero: pad2(m.position),
    titulo: m.title,
    descricao: m.description,
    capa: m.coverUrl ?? null,
    meta: moduleMeta(m),
    percent: moduleProgress(m, data.progress).percent,
    bloqueado: locked.has(m.id),
  }));
}

export function doneModules(data: AreaData) {
  return data.modules.filter((m) => m.lessons.length > 0 && moduleProgress(m, data.progress).percent === 100).length;
}

/** Próxima live agendada (ou a que está ao vivo). */
export function liveStatus(lives: LiveSession[]) {
  const live = lives.find((l) => l.status === "ao_vivo") ?? null;
  const now = Date.now();
  const next =
    lives
      .filter((l) => l.status === "agendada" && new Date(l.startsAt).getTime() > now - 2 * 3_600_000)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0] ?? null;
  return { live, next };
}

export function shortDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: TZ }).format(new Date(iso));
}

export function hourLabel(iso: string) {
  const t = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso));
  return t.replace(":", "h");
}

export function weekdayLabel(iso: string) {
  const w = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: TZ }).format(new Date(iso)).replace("-feira", "");
  return w.charAt(0).toUpperCase() + w.slice(1);
}

export function dayMonth(iso: string) {
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", timeZone: TZ }).format(d);
  const month = new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: TZ }).format(d).replace(".", "").toUpperCase();
  return { day, month };
}

export function durationLabel(seconds: number | null | undefined) {
  if (!seconds) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h ? `${h}h ${pad2(m)}min` : `${m} min`;
}

/** "há 2 h", "ontem, 20h", "seg, 09h", "27/11". */
export function relativeWhen(iso: string, now = new Date()) {
  const d = new Date(iso);
  const diff = now.getTime() - d.getTime();
  const key = (x: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(x);
  const hour = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", timeZone: TZ }).format(d) + "h";
  if (key(d) === key(now)) {
    const h = Math.floor(diff / 3_600_000);
    if (h < 1) return `há ${Math.max(1, Math.floor(diff / 60_000))} min`;
    return `há ${h} h`;
  }
  const y = new Date(now.getTime() - 86_400_000);
  if (key(d) === key(y)) return `ontem, ${hour}`;
  if (diff < 7 * 86_400_000) {
    const wd = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: TZ }).format(d).replace(".", "");
    return `${wd}, ${hour}`;
  }
  return shortDate(iso);
}

/** Grupo do histórico: HOJE, ONTEM, ESTA SEMANA, ANTES. */
export function historyGroup(iso: string, now = new Date()) {
  const key = (x: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(x);
  const d = new Date(iso);
  if (key(d) === key(now)) return "HOJE";
  if (key(d) === key(new Date(now.getTime() - 86_400_000))) return "ONTEM";
  if (now.getTime() - d.getTime() < 7 * 86_400_000) return "ESTA SEMANA";
  return "ANTES";
}

/** Dias da semana atual (seg a dom) com atividade, e quantos dias seguidos até hoje. */
export function weekActivity(dates: string[], now = new Date()) {
  const key = (x: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(x);
  const active = new Set(dates.map((d) => key(new Date(d))));
  const todayIdx = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: TZ }).format(now));
  const days = ["S", "T", "Q", "Q", "S", "S", "D"].map((label, i) => {
    const d = new Date(now.getTime() + (i - todayIdx) * 86_400_000);
    return { label, on: active.has(key(d)) };
  });
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    if (active.has(key(new Date(now.getTime() - i * 86_400_000)))) streak++;
    else if (i > 0 || streak > 0) break;
  }
  return { days, streak };
}

export function countdown(iso: string, now = Date.now()) {
  const ms = Math.max(0, new Date(iso).getTime() - now);
  return {
    dias: pad2(Math.floor(ms / 86_400_000)),
    horas: pad2(Math.floor((ms % 86_400_000) / 3_600_000)),
    min: pad2(Math.floor((ms % 3_600_000) / 60_000)),
  };
}

/** Link do Google Agenda para adicionar a live. */
export function calendarUrl(live: LiveSession) {
  const start = new Date(live.startsAt);
  const end = new Date(start.getTime() + 60 * 60_000);
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const q = new URLSearchParams({ action: "TEMPLATE", text: live.title, dates: `${f(start)}/${f(end)}`, details: "Live do Método Paulo Recomenda, na área de membros." });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** Quantas datas caem nos últimos 7 dias. */
export function inLastWeek(dates: string[], now = Date.now()) {
  return dates.filter((d) => now - new Date(d).getTime() < 7 * 86_400_000).length;
}
