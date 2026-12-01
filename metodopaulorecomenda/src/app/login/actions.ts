"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isDemo } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { mode: "senha" | "link"; email?: string; message?: string; error?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const safeNext = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v : "/";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
};

/** Entrar com e-mail e senha. */
export async function signInWithPassword(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!EMAIL_RE.test(email)) return { mode: "senha", email, error: "Digite um e-mail válido." };
  if (!password) return { mode: "senha", email, error: "Digite sua senha." };
  if (isDemo) redirect("/");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status === 429) return { mode: "senha", email, error: "Muitas tentativas. Aguarde um minuto e tente de novo." };
    // Mesma mensagem para e-mail inexistente ou senha errada (não revela quem é aluno).
    return { mode: "senha", email, error: "E-mail ou senha incorretos. Se ainda não criou sua senha, use o link abaixo." };
  }
  redirect(safeNext(formData.get("next")));
}

/** Primeiro acesso ou esqueci a senha: manda um link para criar/trocar a senha. */
export async function sendPasswordLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { mode: "link", email, error: "Digite um e-mail válido." };
  if (isDemo) redirect("/definir-senha");

  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm?next=${encodeURIComponent("/definir-senha")}`,
  });
  if (error && error.status === 429) {
    return { mode: "link", email, error: "Muitos pedidos seguidos. Aguarde alguns minutos e tente de novo." };
  }
  // Mesma resposta para e-mail cadastrado ou não.
  return {
    mode: "link",
    email,
    message: "Se esse e-mail tiver acesso, enviamos um link para você criar sua senha. Confira também o spam e a aba Promoções.",
  };
}
