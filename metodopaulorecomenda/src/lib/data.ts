import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getDemoData } from "./demo-data";
import { isDemo } from "./env";
import { createClient } from "./supabase/server";
import { createServiceClient } from "./supabase/service";
import { acessoLivre } from "./env";
import { VISITANTE_ID } from "./types";
import type { AreaData, LessonProgress, LiveSession, Member, Module, Role } from "./types";

const ONLINE_WINDOW_MS = 5 * 60_000;

/**
 * Carrega tudo que a área precisa para o usuário logado.
 * Sem login → /login. Logado sem matrícula ativa → /sem-acesso.
 * Todas as consultas passam pelo RLS com o token do próprio usuário.
 */
export const loadAreaData = cache(async (): Promise<AreaData> => {
  // Área sempre renderizada por requisição (dados do aluno logado).
  await connection();
  if (isDemo) return getDemoData();

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    const service = acessoLivre ? createServiceClient() : null;
    if (!service) redirect("/login");
    return loadVisitorData(service);
  }

  const { data: hasAccess } = await supabase.rpc("has_active_access");
  if (!hasAccess) redirect("/sem-acesso");

  // Presença para a lista "Online agora" (não bloqueia a página se falhar).
  void supabase.rpc("touch_last_seen");

  const [profileRes, modulesRes, progressRes, livesRes, remindersRes, membersRes, settingsRes] = await Promise.all([
    supabase.from("profiles").select("id, full_name, role, avatar_url").eq("id", userId).single(),
    supabase
      .from("modules")
      .select(
        "id, position, slug, title, description, cover_url, lessons(id, module_id, position, title, description, video_provider, video_id, duration_seconds, thumbnail_url, published)",
      )
      .eq("published", true)
      .order("position"),
    supabase.from("lesson_progress").select("lesson_id, completed_at, updated_at").eq("user_id", userId),
    supabase
      .from("live_sessions")
      .select("id, title, host_name, starts_at, status, join_url, recording_provider, recording_video_id, recording_thumbnail_url")
      .eq("published", true)
      .order("starts_at", { ascending: true }),
    supabase.from("live_reminders").select("live_id").eq("user_id", userId),
    supabase
      .from("profiles")
      .select("id, full_name, avatar_url, role, last_seen_at")
      .order("last_seen_at", { ascending: false, nullsFirst: false })
      .limit(30),
    supabase.from("site_settings").select("key, value").in("key", ["community_url", "welcome_video_url", "support_url"]),
  ]);

  const firstError = [profileRes, modulesRes, progressRes, livesRes, remindersRes, membersRes].find((r) => r.error)?.error;
  if (firstError) throw new Error(`Falha ao carregar a área: ${firstError.message}`);

  const modules: Module[] = (modulesRes.data ?? []).map((m) => ({
    id: m.id,
    position: m.position,
    slug: m.slug,
    title: m.title,
    description: m.description,
    coverUrl: m.cover_url ?? null,
    lessons: (m.lessons ?? [])
      .filter((l) => l.published)
      .sort((a, b) => a.position - b.position)
      .map((l) => ({
        id: l.id,
        moduleId: l.module_id,
        position: l.position,
        title: l.title,
        description: l.description,
        videoProvider: l.video_provider,
        videoId: l.video_id,
        durationSeconds: l.duration_seconds,
        thumbnailUrl: l.thumbnail_url,
      })),
  }));

  const progress: Record<string, LessonProgress> = {};
  for (const p of progressRes.data ?? []) {
    progress[p.lesson_id] = { lessonId: p.lesson_id, completedAt: p.completed_at, updatedAt: p.updated_at };
  }

  const lives: LiveSession[] = (livesRes.data ?? []).map((l) => ({
    id: l.id,
    title: l.title,
    hostName: l.host_name,
    startsAt: l.starts_at,
    status: l.status,
    joinUrl: l.join_url,
    recordingProvider: l.recording_provider,
    recordingVideoId: l.recording_video_id,
    recordingThumbnailUrl: l.recording_thumbnail_url,
  }));

  const staffOrder: Record<Role, number> = { mentor: 0, admin: 1, moderador: 2, aluno: 3 };
  const now = Date.now();
  const members: Member[] = (membersRes.data ?? [])
    .map((p) => ({
      id: p.id,
      fullName: p.full_name || "Membro",
      avatarUrl: p.avatar_url,
      role: p.role as Role,
      online: p.last_seen_at ? now - new Date(p.last_seen_at).getTime() < ONLINE_WINDOW_MS : false,
      currentModulePosition: null,
    }))
    .sort((a, b) => staffOrder[a.role] - staffOrder[b.role] || Number(b.online) - Number(a.online))
    .slice(0, 6);

  const settings = new Map(((settingsRes.data ?? []) as { key: string; value: string }[]).map((r) => [r.key, r.value]));
  const setting = (k: string) => settings.get(k) || null;
  const profile = profileRes.data!;
  return {
    viewer: { id: profile.id, fullName: profile.full_name, role: profile.role as Role, avatarUrl: profile.avatar_url ?? null },
    modules,
    progress,
    lives,
    reminders: (remindersRes.data ?? []).map((r) => r.live_id),
    members,
    communityUrl: setting("community_url"),
    welcomeVideoUrl: setting("welcome_video_url"),
    supportUrl: setting("support_url"),
  };
});

type Service = NonNullable<ReturnType<typeof createServiceClient>>;

/** Acesso livre: só conteúdo publicado, sem progresso, lembretes nem lista de membros. */
async function loadVisitorData(supabase: Service): Promise<AreaData> {
  await diagnosticoConexao();
  const [modulesRes, livesRes, settingsRes] = await Promise.all([
    supabase
      .from("modules")
      .select("id, position, slug, title, description, cover_url, lessons(id, module_id, position, title, description, video_provider, video_id, duration_seconds, thumbnail_url, published)")
      .eq("published", true)
      .order("position"),
    supabase
      .from("live_sessions")
      .select("id, title, host_name, starts_at, status, join_url, recording_provider, recording_video_id, recording_thumbnail_url")
      .eq("published", true)
      .order("starts_at", { ascending: true }),
    supabase.from("site_settings").select("key, value").in("key", ["community_url", "welcome_video_url", "support_url"]),
  ]);
  if (modulesRes.error) throw new Error(`Falha ao carregar a área: ${modulesRes.error.message}`);
  type L = { id: string; module_id: string; position: number; title: string; description: string; video_provider: Module["lessons"][number]["videoProvider"]; video_id: string | null; duration_seconds: number | null; thumbnail_url: string | null; published: boolean };
  const modules: Module[] = (modulesRes.data ?? []).map((m) => ({
    id: m.id,
    position: m.position,
    slug: m.slug,
    title: m.title,
    description: m.description,
    coverUrl: m.cover_url ?? null,
    lessons: ((m.lessons ?? []) as L[])
      .filter((l) => l.published)
      .sort((a, b) => a.position - b.position)
      .map((l) => ({
        id: l.id,
        moduleId: l.module_id,
        position: l.position,
        title: l.title,
        description: l.description,
        videoProvider: l.video_provider,
        videoId: l.video_id,
        durationSeconds: l.duration_seconds,
        thumbnailUrl: l.thumbnail_url,
      })),
  }));
  const lives: LiveSession[] = (livesRes.data ?? []).map((l) => ({
    id: l.id,
    title: l.title,
    hostName: l.host_name,
    startsAt: l.starts_at,
    status: l.status,
    joinUrl: l.join_url,
    recordingProvider: l.recording_provider,
    recordingVideoId: l.recording_video_id,
    recordingThumbnailUrl: l.recording_thumbnail_url,
  }));
  const settings = new Map(((settingsRes.data ?? []) as { key: string; value: string }[]).map((r) => [r.key, r.value]));
  const setting = (k: string) => settings.get(k) || null;
  return {
    // Visitante não é um usuário real: não grava progresso, comentário nem lembrete.
    viewer: { id: VISITANTE_ID, fullName: "Visitante", role: "aluno", avatarUrl: null },
    modules,
    progress: {},
    lives,
    reminders: [],
    members: [],
    communityUrl: setting("community_url"),
    welcomeVideoUrl: setting("welcome_video_url"),
    supportUrl: setting("support_url"),
  };
}

/** Registra no log da Vercel por que o servidor não alcança o Supabase (sem expor chaves). */
let diagnosticoFeito = false;
async function diagnosticoConexao() {
  if (diagnosticoFeito) return;
  diagnosticoFeito = true;
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\s+/g, "");
  let host = "(URL inválida)";
  try {
    host = new URL(url).host;
  } catch {
    console.error(`[diagnostico] NEXT_PUBLIC_SUPABASE_URL inválida: tamanho ${url.length}, começa com "${url.slice(0, 8)}"`);
    return;
  }
  try {
    const r = await fetch(`https://${host}/auth/v1/health`, { cache: "no-store" });
    console.error(`[diagnostico] ${host} respondeu ${r.status}`);
  } catch (e) {
    const c = (e as { cause?: { code?: string; message?: string } }).cause;
    console.error(`[diagnostico] ${host} sem conexão: ${c?.code ?? ""} ${c?.message ?? String(e)}`);
  }
}
