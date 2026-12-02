"use client";

import { ArrowUpRight } from "@/components/p/icons";
import { useActionState, useState } from "react";
import { sendPasswordLink, signInWithPassword, type LoginState } from "./actions";

function Entrar({ children, pending }: { children: React.ReactNode; pending: boolean }) {
  return (
    <button className="p-cta p-login__entrar" type="submit" disabled={pending}>
      {children}
      <span className="p-cta__seta"><ArrowUpRight /></span>
    </button>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [login, loginAction, entering] = useActionState<LoginState, FormData>(signInWithPassword, { mode: "senha" });
  const [link, linkAction, sending] = useActionState<LoginState, FormData>(sendPasswordLink, { mode: "link" });
  const [mode, setMode] = useState<"senha" | "link">("senha");
  const [email, setEmail] = useState("");

  if (mode === "link") {
    return (
      <form action={linkAction} className="p-form">
        <p className="p-msg p-msg--ok">Primeiro acesso ou esqueceu a senha? Digite o e-mail da compra e enviamos um link para você criar uma senha nova.</p>
        {link.message && <p className="p-msg p-msg--ok" role="status">{link.message}</p>}
        {link.error && <p className="p-msg p-msg--erro" role="alert">{link.error}</p>}
        <div className="p-campo">
          <label htmlFor="email-link">E-mail</label>
          <input className="p-input" id="email-link" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <Entrar pending={sending}>{sending ? "ENVIANDO..." : "ENVIAR LINK"}</Entrar>
        <button type="button" className="p-login__link" onClick={() => setMode("senha")}>Voltar para entrar com senha</button>
      </form>
    );
  }

  return (
    <form action={loginAction} className="p-form">
      <input type="hidden" name="next" value={next} />
      {login.error && <p className="p-msg p-msg--erro" role="alert">{login.error}</p>}
      <div className="p-campo">
        <label htmlFor="email">E-mail</label>
        <input className="p-input" id="email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="p-campo">
        <label htmlFor="password">Senha</label>
        <input className="p-input" id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <Entrar pending={entering}>{entering ? "ENTRANDO..." : "ENTRAR"}</Entrar>
      <button type="button" className="p-login__link" onClick={() => setMode("link")}>Primeiro acesso ou esqueci a senha</button>
    </form>
  );
}
