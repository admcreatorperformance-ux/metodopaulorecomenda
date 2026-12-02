import type { AreaData } from "./types";

export type OnboardingStep = {
  key: "recado" | "comunidade" | "nome";
  titulo: string;
  desc: string;
  link: string;
  href: string;
  external: boolean;
  serverDone: boolean;
};

/** Passos do primeiro acesso, só os que têm destino real configurado. */
export function onboardingSteps(data: AreaData): OnboardingStep[] {
  const steps: OnboardingStep[] = [];
  if (data.welcomeVideoUrl) {
    steps.push({ key: "recado", titulo: "Assista ao recado do Paulo", desc: "Um vídeo curto explicando como aproveitar o método do jeito certo.", link: "Assistir agora", href: "/boas-vindas", external: false, serverDone: false });
  }
  steps.push({
    key: "nome",
    titulo: "Confirme seu nome no certificado",
    desc: "Escreva seu nome completo do jeito que deve aparecer no certificado.",
    link: "Ir para meu perfil",
    href: "/perfil",
    external: false,
    serverDone: data.viewer.fullName.trim().split(/\s+/).length >= 2,
  });
  if (data.communityUrl) {
    steps.push({ key: "comunidade", titulo: "Entre na comunidade", desc: "Grupo exclusivo no WhatsApp com avisos das aulas, lives e networking.", link: "Entrar no grupo", href: data.communityUrl, external: true, serverDone: false });
  }
  return steps;
}
