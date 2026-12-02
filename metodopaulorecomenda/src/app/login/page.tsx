import { Suspense } from "react";
import { LoginForm } from "./login-form";
import { Faixa, Logo } from "@/components/p/ui";

export const metadata = { title: "Entrar | Método Paulo Recomenda" };

type SP = Promise<{ next?: string; erro?: string }>;

export default function LoginPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<div className="p-login" />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: { searchParams: SP }) {
  const { next = "/", erro } = await searchParams;
  return (
    <div className="p-login modo-claro">
      <Faixa />
      <div className="p-login__form">
        <Logo />
        <div className="p-login__campos">
          <h1 className="p-login__titulo">
            Área de membros
            <strong>Método Paulo Recomenda</strong>
          </h1>
          <p className="p-login__desc">Entre com o e-mail que você usou na compra e a sua senha.</p>
          {erro === "link" && <p className="p-msg p-msg--erro">Esse link expirou ou já foi usado. Peça um novo em &quot;Primeiro acesso ou esqueci a senha&quot;.</p>}
          <LoginForm next={next} />
          <p className="p-login__nota">Use o mesmo e-mail da compra. Se o link não chegar, confira o spam e a aba Promoções.</p>
        </div>
      </div>
      <div className="p-login__visual" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/figma/login-visual.webp" alt="" />
      </div>
    </div>
  );
}
