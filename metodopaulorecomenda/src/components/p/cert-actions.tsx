"use client";

import { Download, Share2 } from "@/components/p/icons";
import { useState } from "react";

export function CertActions({ verifyUrl, enabled }: { verifyUrl: string; enabled: boolean }) {
  const [copiado, setCopiado] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Meu certificado · Método Paulo Recomenda", url: verifyUrl });
      else {
        await navigator.clipboard.writeText(verifyUrl);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2500);
      }
    } catch {
      /* cancelado */
    }
  };
  return (
    <div className="p-btn-row no-print">
      <button type="button" className={`p-btn ${enabled ? "p-btn--primario" : "p-btn--primario p-btn--desativado"}`} onClick={() => window.print()} disabled={!enabled}>
        <Download /> Baixar PDF
      </button>
      <button type="button" className="p-btn p-btn--secundario" onClick={share} disabled={!enabled} style={enabled ? undefined : { color: "var(--texto-apoio)" }}>
        <Share2 /> {copiado ? "Link copiado" : "Compartilhar"}
      </button>
    </div>
  );
}
