// As variáveis foram coladas na Vercel com quebras de linha: tira todo espaço antes de usar.
const limpa = (v: string | undefined) => (v ?? "").replace(/\s+/g, "");
export const supabaseUrl = limpa(process.env.NEXT_PUBLIC_SUPABASE_URL);
export const supabaseKey = limpa(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/**
 * Acesso livre (temporário): com ACESSO_LIVRE=1 na Vercel, quem não está logado entra como
 * visitante e vê o conteúdo publicado, só para leitura. O painel admin continua exigindo login.
 * Para fechar de novo: apagar a variável na Vercel e publicar outra vez.
 */
export const acessoLivre = process.env.ACESSO_LIVRE === "1";

/**
 * Modo demonstração: só liga quando o Supabase NÃO está configurado e
 * DEMO_MODE=1 ou o deploy é da branch "demo" na Vercel (prévia sem login, dados de exemplo).
 */
export const isDemo =
  !supabaseConfigured && (process.env.DEMO_MODE === "1" || process.env.VERCEL_GIT_COMMIT_REF === "demo");
