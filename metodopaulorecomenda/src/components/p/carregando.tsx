import { Faixa } from "./ui";

/** Esqueleto do conteúdo de uma página (aparece na hora em que o aluno clica). */
export function EsqueletoPagina() {
  return (
    <div className="p-esq-pagina" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando…</span>
      <div className="p-esq p-esq--escuro" style={{ height: 260, borderRadius: 20 }} />
      <div className="p-esq" style={{ height: 28, width: 260, borderRadius: 8 }} />
      <div className="p-esq-grade">
        <div className="p-esq" style={{ height: 220 }} />
        <div className="p-esq" style={{ height: 220 }} />
        <div className="p-esq" style={{ height: 220 }} />
      </div>
    </div>
  );
}

/** Esqueleto da plataforma inteira, enquanto os dados do aluno carregam. */
export function EsqueletoShell() {
  return (
    <div className="p-app modo-claro">
      <div className="p-esq-shell">
        <div className="p-esq p-esq--escuro p-esq-shell__lado" />
        <div className="p-esq-shell__main">
          <div className="p-esq" style={{ height: 48, maxWidth: 560, borderRadius: 999 }} />
          <EsqueletoPagina />
        </div>
      </div>
    </div>
  );
}

/** Abertura curta ao acessar a plataforma. Aparece uma vez por sessão do navegador. */
export function Abertura() {
  const script = `try{if(sessionStorage.getItem("mpr:intro")){document.documentElement.dataset.intro="0"}else{sessionStorage.setItem("mpr:intro","1")}}catch(e){}`;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <div className="p-app p-intro" aria-hidden="true">
        <Faixa />
        <div className="p-intro__logo">
          <span className="p-intro__top">MÉTODO</span>
          <span className="p-intro__main">
            PAULO <b>RECOMENDA</b>
          </span>
          <span className="p-intro__linha" />
        </div>
      </div>
    </>
  );
}
