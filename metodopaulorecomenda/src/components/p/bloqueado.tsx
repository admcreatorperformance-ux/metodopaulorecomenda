import Link from "next/link";
import { Lock } from "@/components/p/icons";

/** Aviso para quem abre um módulo/aula ainda bloqueado pelo link direto. */
export function ModuloBloqueado({ numero, anterior }: { numero: string; anterior: string | null }) {
  return (
    <div className="p-card p-card--p28" style={{ alignItems: "flex-start", gap: 14 }}>
      <span className="p-icone-box"><Lock /></span>
      <p className="p-card__titulo">Módulo {numero} ainda bloqueado</p>
      <p className="p-passo__desc">
        {anterior ? `Conclua o módulo ${anterior} para liberar este módulo.` : "Conclua o módulo anterior para liberar este módulo."}
      </p>
      <Link href="/modulos" className="p-btn p-btn--primario">Ver meus módulos</Link>
    </div>
  );
}
