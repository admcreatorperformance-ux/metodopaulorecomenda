import "server-only";
import { cache } from "react";
import { acessoLivre } from "./env";
import { createClient } from "./supabase/server";
import { createServiceClient } from "./supabase/service";

/**
 * Visitante = acesso livre ligado e ninguém logado. Ele lê só conteúdo publicado,
 * pelo cliente do servidor (a chave secreta nunca sai do servidor) e nunca escreve.
 */
export const isVisitor = cache(async (): Promise<boolean> => {
  if (!acessoLivre) return false;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return !data?.claims?.sub;
});

/** Cliente para ler conteúdo: o do aluno (com RLS) ou, para visitante, o do servidor. */
export async function contentClient() {
  if (await isVisitor()) {
    const service = createServiceClient();
    if (service) return service;
  }
  return createClient();
}
