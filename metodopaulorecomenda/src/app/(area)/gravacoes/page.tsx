import { AoVivoSegmento } from "@/components/p/ao-vivo-seg";
import { GravacoesGrade } from "@/components/p/gravacoes-grade";
import { BannerPagina } from "@/components/p/ui";
import { splitLives } from "@/lib/course";
import { loadAreaData } from "@/lib/data";
import { shortDate } from "@/lib/plataforma";

export const metadata = { title: "Gravações | Método Paulo Recomenda" };

export default async function GravacoesPage() {
  const data = await loadAreaData();
  const { recordings } = splitLives(data.lives);
  return (
    <>
      <BannerPagina rotulo="LIVES GRAVADAS" titulo="Todas as lives" destaque="gravadas" descricao="Perdeu alguma live? Assista quando quiser. As gravações aparecem aqui depois de cada live." />
      <AoVivoSegmento atual="gravacoes" />
      <GravacoesGrade itens={recordings.map((r) => ({ id: r.id, titulo: r.title, meta: `${shortDate(r.startsAt)} · ${r.hostName}`, thumb: r.recordingThumbnailUrl }))} />
    </>
  );
}
