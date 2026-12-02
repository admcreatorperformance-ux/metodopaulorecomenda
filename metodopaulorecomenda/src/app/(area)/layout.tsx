import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { currentLesson, initials } from "@/lib/course";
import { loadAreaData } from "@/lib/data";
import { isDemo } from "@/lib/env";
import { courseCompletion } from "@/lib/extras";
import { onboardingSteps } from "@/lib/onboarding";
import { liveStatus, shortDate } from "@/lib/plataforma";
import { Abertura, EsqueletoShell } from "@/components/p/carregando";

async function AreaShell({ children }: { children: React.ReactNode }) {
  const data = await loadAreaData();
  const { live, next } = liveStatus(data.lives);
  const { total, done } = courseCompletion(data);
  const firstAccess = data.modules.length === 0;
  const lesson = currentLesson(data);
  const onb = onboardingSteps(data);

  const card = firstAccess
    ? {
        title: "Seu progresso no método",
        percent: 0,
        cta: data.communityUrl ? { label: "Entrar na comunidade", href: data.communityUrl, external: true } : { label: "Ver o passo a passo", href: "/" },
      }
    : {
        title: "Seu progresso no método",
        percent: total ? Math.round((done / total) * 100) : 0,
        cta: total && done === total ? { label: "Ver meu certificado", href: "/certificado" } : { label: "Continuar de onde parei", href: lesson ? `/aula/${lesson.id}` : "/modulos" },
      };

  return (
    <>
      <AppShell
        name={data.viewer.fullName}
        initials={initials(data.viewer.fullName)}
        avatarUrl={data.viewer.avatarUrl}
        liveNow={Boolean(live)}
        nextLiveLabel={next ? shortDate(next.startsAt) : null}
        demo={isDemo}
        isAdmin={data.viewer.role === "admin"}
        card={card}
        onboarding={firstAccess ? { userId: data.viewer.id, steps: onb.map((s) => s.key), serverDone: onb.filter((s) => s.serverDone).map((s) => s.key) } : null}
      >
        <main className="p-conteudo">{children}</main>
      </AppShell>
      {isDemo && <span className="demo-flag">MODO DEMO</span>}
    </>
  );
}

export default function AreaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Abertura />
      <Suspense fallback={<EsqueletoShell />}>
        <AreaShell>{children}</AreaShell>
      </Suspense>
    </>
  );
}
