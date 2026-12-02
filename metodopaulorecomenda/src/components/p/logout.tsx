"use client";

import { LogIn } from "@/components/p/icons";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { signOut } from "@/app/actions";

/** Modal "Sair da sua conta?" (no celular vira bottom sheet). */
export function LogoutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const sair = () =>
    start(async () => {
      await signOut();
      router.replace("/login");
      router.refresh();
    });

  return (
    <div className="p-overlay p-overlay--sheet" onClick={onClose}>
      <div className="p-modal" role="dialog" aria-modal="true" aria-labelledby="sair-titulo" onClick={(e) => e.stopPropagation()}>
        <span className="p-modal__alca" aria-hidden="true" />
        <span className="p-modal__icone" aria-hidden="true">
          <LogIn />
        </span>
        <h2 id="sair-titulo" className="p-modal__titulo">Sair da sua conta?</h2>
        <p className="p-modal__texto">Você vai precisar entrar de novo com seu e-mail e senha para acessar as aulas.</p>
        <div className="p-modal__botoes">
          <button ref={cancelRef} type="button" className="p-btn p-btn--secundario" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="p-btn p-btn--primario" onClick={sair} disabled={pending}>
            {pending ? "Saindo..." : "Sair"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Item "Sair da conta" do Perfil no celular. */
export function LogoutItem({ demo }: { demo: boolean }) {
  const [open, setOpen] = useState(false);
  if (demo) return null;
  return (
    <>
      <button type="button" className="p-pm-item p-pm-sair" onClick={() => setOpen(true)}>
        <span className="p-pm-item__icone">
          <LogIn />
        </span>
        <span className="p-pm-item__txt">Sair da conta</span>
      </button>
      <LogoutDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
