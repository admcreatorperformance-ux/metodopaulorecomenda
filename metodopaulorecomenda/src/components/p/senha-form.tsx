"use client";

import { useActionState } from "react";
import { changePassword, type SenhaPerfilState } from "@/app/member-actions";

export function SenhaForm() {
  const [state, action, pending] = useActionState<SenhaPerfilState, FormData>(changePassword, {});
  return (
    <form action={action} className="p-card p-card--p28 p-form">
      <p className="p-card__titulo">Trocar minha senha</p>
      {state.ok && <p className="p-msg p-msg--ok" role="status">{state.ok}</p>}
      {state.error && <p className="p-msg p-msg--erro" role="alert">{state.error}</p>}
      <div className="p-campo">
        <label htmlFor="current">Senha atual</label>
        <input className="p-input" id="current" name="current" type="password" autoComplete="current-password" required />
      </div>
      <div className="p-form__duplo">
        <div className="p-campo">
          <label htmlFor="password">Nova senha</label>
          <input className="p-input" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required placeholder="Mínimo de 8 caracteres" />
        </div>
        <div className="p-campo">
          <label htmlFor="confirm">Confirmar nova senha</label>
          <input className="p-input" id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required placeholder="Repita a nova senha" />
        </div>
      </div>
      <div className="p-form__rodape">
        <button className="p-btn p-btn--secundario" type="submit" disabled={pending}>{pending ? "Salvando..." : "Atualizar senha"}</button>
      </div>
    </form>
  );
}
