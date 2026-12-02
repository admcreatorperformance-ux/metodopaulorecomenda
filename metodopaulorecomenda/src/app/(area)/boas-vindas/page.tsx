import { redirect } from "next/navigation";
import { BannerPagina } from "@/components/p/ui";
import { embedUrl } from "@/lib/course";
import { loadAreaData } from "@/lib/data";

export const metadata = { title: "Boas-vindas | Método Paulo Recomenda" };

/** Descobre o player a partir do link cadastrado (Drive, YouTube, Vimeo, Bunny ou Panda). */
function playerFor(url: string) {
  if (/drive\.google\.com/.test(url)) return embedUrl("drive", url);
  const yt = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/);
  if (/youtu/.test(url) && yt) return embedUrl("youtube", yt[1]);
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return embedUrl("vimeo", vm[1]);
  return embedUrl("panda", url);
}

export default async function BoasVindasPage() {
  const data = await loadAreaData();
  if (!data.welcomeVideoUrl) redirect("/");
  const src = playerFor(data.welcomeVideoUrl);
  return (
    <>
      <BannerPagina rotulo="BOAS-VINDAS AO MÉTODO" titulo="Um recado do" destaque="Paulo" descricao="Assista antes da primeira aula: é o jeito certo de aproveitar o método." />
      <div className="p-card" style={{ padding: 0, overflow: "hidden" }}>
        {src ? (
          <div style={{ position: "relative", aspectRatio: "16 / 9", background: "#000" }}>
            <iframe src={src} title="Recado do Paulo" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} />
          </div>
        ) : (
          <p className="p-vazio">Não foi possível abrir esse vídeo. Avise a equipe.</p>
        )}
      </div>
    </>
  );
}
