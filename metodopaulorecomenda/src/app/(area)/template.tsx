// Remonta a cada navegação: os blocos da página entram em sequência (ver .p-pagina no CSS).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="p-pagina">{children}</div>;
}
