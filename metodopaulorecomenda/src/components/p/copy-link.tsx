"use client";

import { Link as LinkIcon } from "@/components/p/icons";
import { useState } from "react";

export function CopyLink({ url }: { url: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="p-btn p-btn--secundario"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setOk(true);
          setTimeout(() => setOk(false), 2500);
        } catch {
          /* sem permissão de área de transferência */
        }
      }}
    >
      <LinkIcon /> {ok ? "Link copiado" : "Copiar link"}
    </button>
  );
}
