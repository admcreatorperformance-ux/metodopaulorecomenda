export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/**
 * Modo demonstração: só liga quando o Supabase NÃO está configurado e
 * DEMO_MODE=1 ou o deploy é da branch "demo" na Vercel (prévia sem login, dados de exemplo).
 */
export const isDemo =
  !supabaseConfigured && (process.env.DEMO_MODE === "1" || process.env.VERCEL_GIT_COMMIT_REF === "demo");
