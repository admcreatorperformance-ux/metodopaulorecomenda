import { Camera, Lock } from "@/components/p/icons";
import { Flash } from "@/components/admin/flash";
import { AvatarUpload } from "@/components/upload-fields";
import { updateProfile } from "@/app/member-actions";
import { initials } from "@/lib/course";
import type { Viewer } from "@/lib/types";
import { SenhaForm } from "./senha-form";

/** "Seus dados" + "Trocar minha senha" (usados no computador e em Perfil › Dados e senha). */
export function PerfilDados({ viewer, email, demo, ok, erro }: { viewer: Viewer; email: string; demo: boolean; ok?: string; erro?: string }) {
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <form action={updateProfile} className="p-card p-card--p28 p-form">
        <p className="p-card__titulo">Seus dados</p>
        <div className="p-foto">
          <span className="p-foto__img">
            {viewer.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={viewer.avatarUrl} alt="Sua foto" />
            ) : (
              initials(viewer.fullName)
            )}
          </span>
          <div className="p-foto__acoes">
            <AvatarUpload userId={viewer.id} demo={demo} labelClass="p-btn p-btn--secundario" icon={<Camera />} />
            <p className="p-apoio">JPG, PNG ou WEBP, até 3 MB.</p>
          </div>
        </div>
        <div className="p-campo">
          <label htmlFor="full_name">Nome completo</label>
          <input className="p-input" id="full_name" name="full_name" defaultValue={viewer.fullName} required minLength={2} maxLength={80} autoComplete="name" />
          <p className="p-apoio">Escreva como quer que apareça no certificado.</p>
        </div>
        <div className="p-campo">
          <span className="p-campo__label">E-mail</span>
          <div className="p-input p-input--lock" aria-label="E-mail (não editável)">
            <span>{email}</span>
            <Lock />
          </div>
          <p className="p-apoio">Para trocar o e-mail, fale com o suporte.</p>
        </div>
        <div className="p-form__rodape">
          <button className="p-btn p-btn--primario" type="submit">Salvar alterações</button>
        </div>
      </form>
      <SenhaForm />
    </>
  );
}
