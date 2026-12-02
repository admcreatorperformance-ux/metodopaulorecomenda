"use client";

import { useActionState } from "react";
import { ArrowUpRightIcon } from "@/components/icons";
import { setPassword, type SenhaState } from "./actions";

export function SenhaForm() {
  const [state, action, saving] = useActionState<SenhaState, FormData>(setPassword, {});
  return (
    <form action={action}>
      {state.error && <p className="form-msg form-msg--err" role="alert">{state.error}</p>}
      <div className="field">
        <label htmlFor="password">Nova senha</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <span className="field-help">Pelo menos 8 caracteres.</span>
      </div>
      <div className="field">
        <label htmlFor="confirm">Repita a senha</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      <button className="btn-primary" type="submit" disabled={saving}>
        {saving ? "Salvando..." : "Salvar senha"} <span className="btn-primary__icon"><ArrowUpRightIcon /></span>
      </button>
    </form>
  );
}
