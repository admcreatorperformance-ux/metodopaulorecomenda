import { Brand } from "@/components/brand";
import { SenhaForm } from "./senha-form";

export const metadata = { title: "Criar senha | Método Paulo Recomenda" };

/** Criar ou trocar a senha. Só abre logado (o proxy manda para /login sem sessão). */
export default function DefinirSenhaPage() {
  return (
    <div className="auth">
      <div className="auth__form">
        <Brand />
        <h1>
          Crie sua senha
          <strong>Método Paulo Recomenda</strong>
        </h1>
        <p className="auth__lead">Daqui para frente você entra com o seu e-mail e esta senha.</p>
        <SenhaForm />
      </div>
      <div className="auth__visual" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="band" src="/brand/faixa-sinal.svg" alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="photo" src="/img/paulo-hero.webp" alt="" />
      </div>
    </div>
  );
}
