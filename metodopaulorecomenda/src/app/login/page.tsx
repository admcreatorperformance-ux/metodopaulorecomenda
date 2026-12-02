import { Suspense } from "react";
import { LoginForm } from "./login-form";
import { Brand } from "@/components/brand";

export const metadata = { title: "Entrar | Método Paulo Recomenda" };

type SP = Promise<{ next?: string; erro?: string }>;

export default function LoginPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<div className="auth" />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: { searchParams: SP }) {
  const { next = "/", erro } = await searchParams;
  return (
    <div className="auth">
      <div className="auth__form">
        <Brand />
        <h1>
          Área de membros
          <strong>Método Paulo Recomenda</strong>
        </h1>
        <p className="auth__lead">Entre com o e-mail que você usou na compra e a sua senha.</p>
        {erro === "link" && <p className="form-msg form-msg--err">Esse link expirou ou já foi usado. Peça um novo em &quot;Primeiro acesso ou esqueci a senha&quot;.</p>}
        <LoginForm next={next} />
        <p className="auth__help">Use o mesmo e-mail da compra. Se o link não chegar, confira o spam e a aba Promoções.</p>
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
