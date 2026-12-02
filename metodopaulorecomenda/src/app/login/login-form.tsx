"use client";

import { useActionState, useState } from "react";
import { ArrowUpRightIcon } from "@/components/icons";
import { sendPasswordLink, signInWithPassword, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [login, loginAction, entering] = useActionState<LoginState, FormData>(signInWithPassword, { mode: "senha" });
  const [link, linkAction, sending] = useActionState<LoginState, FormData>(sendPasswordLink, { mode: "link" });
  const [mode, setMode] = useState<"senha" | "link">("senha");
  const [email, setEmail] = useState("");

  if (mode === "link") {
    return (
      <form action={linkAction}>
        <p className="form-msg form-msg--ok">Primeiro acesso ou esqueceu a senha? Digite o e-mail da compra e enviamos um link para você criar uma senha nova.</p>
        {link.message && <p className="form-msg form-msg--ok" role="status">{link.message}</p>}
        {link.error && <p className="form-msg form-msg--err" role="alert">{link.error}</p>}
        <div className="field">
          <label htmlFor="email-link">Seu e-mail</label>
          <input id="email-link" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button className="btn-primary" type="submit" disabled={sending}>
          {sending ? "Enviando..." : "Enviar link"} <span className="btn-primary__icon"><ArrowUpRightIcon /></span>
        </button>
        <div>
          <button type="button" className="link-btn" onClick={() => setMode("senha")}>Voltar para entrar com senha</button>
        </div>
      </form>
    );
  }

  return (
    <form action={loginAction}>
      <input type="hidden" name="next" value={next} />
      {login.error && <p className="form-msg form-msg--err" role="alert">{login.error}</p>}
      <div className="field">
        <label htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="password">Senha</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <button className="btn-primary" type="submit" disabled={entering}>
        {entering ? "Entrando..." : "Entrar"} <span className="btn-primary__icon"><ArrowUpRightIcon /></span>
      </button>
      <div>
        <button type="button" className="link-btn" onClick={() => setMode("link")}>Primeiro acesso ou esqueci a senha</button>
      </div>
    </form>
  );
}
