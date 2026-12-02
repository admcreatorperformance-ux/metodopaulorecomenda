import Link from "next/link";

/** Abas do celular: Próximas | Gravações. */
export function AoVivoSegmento({ atual }: { atual: "proximas" | "gravacoes" }) {
  return (
    <nav className="p-segmento" aria-label="Ao vivo">
      <Link href="/ao-vivo" aria-current={atual === "proximas" ? "page" : undefined}>Próximas</Link>
      <Link href="/gravacoes" aria-current={atual === "gravacoes" ? "page" : undefined}>Gravações</Link>
    </nav>
  );
}
