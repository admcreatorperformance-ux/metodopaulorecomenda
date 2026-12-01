"use server";

import { redirect } from "next/navigation";
import { isDemo } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type SenhaState = { error?: string };

/** Cria ou troca a senha de quem está logado (pelo link do e-mail ou pelo perfil). */
export async function setPassword(_prev: SenhaState, formData: FormData): Promise<SenhaState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "A senha precisa ter pelo menos 8 caracteres." };
  if (password !== confirm) return { error: "As duas senhas não são iguais." };
  if (isDemo) redirect("/?senha=ok");

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return { error: "Seu link expirou. Volte para o login e peça um novo." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (/different from the old/i.test(error.message)) return { error: "Escolha uma senha diferente da atual." };
    if (/weak|short|characters/i.test(error.message)) return { error: "Senha fraca. Use pelo menos 8 caracteres, misturando letras e números." };
    return { error: "Não deu para salvar a senha agora. Tente de novo em instantes." };
  }
  redirect("/?senha=ok");
}
