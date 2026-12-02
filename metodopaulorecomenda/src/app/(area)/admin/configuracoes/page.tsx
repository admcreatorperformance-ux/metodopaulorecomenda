import { Flash, type FlashParams } from "@/components/admin/flash";
import { adminSettings } from "@/lib/admin";
import { saveSettings } from "../actions";

export default async function AdminConfig({ searchParams }: { searchParams: FlashParams }) {
  const [{ ok, erro }, s] = await Promise.all([searchParams, adminSettings()]);
  return (
    <>
      <div className="admin-head">
        <h1 className="page-title">Configurações</h1>
      </div>
      <Flash ok={ok} erro={erro} />
      <form action={saveSettings} className="admin-card" style={{ maxWidth: 640 }}>
        <h2>Links da área</h2>
        <div className="field">
          <label htmlFor="community_url">Link do grupo da comunidade</label>
          <input id="community_url" name="community_url" type="url" defaultValue={s.community_url} placeholder="https://chat.whatsapp.com/..." />
          <span className="field-help">Usado nos botões &quot;Entrar na comunidade&quot; e &quot;Entrar no grupo&quot;. Vazio mostra &quot;Comunidade em breve&quot;.</span>
        </div>
        <div className="field">
          <label htmlFor="welcome_video_url">Vídeo de boas-vindas (recado do Paulo)</label>
          <input id="welcome_video_url" name="welcome_video_url" type="url" defaultValue={s.welcome_video_url} placeholder="Link do Google Drive ou do YouTube" />
          <span className="field-help">Aparece no primeiro acesso, em &quot;Assistir boas-vindas&quot;. Vazio esconde esse passo.</span>
        </div>
        <div className="field">
          <label htmlFor="support_url">Link do suporte</label>
          <input id="support_url" name="support_url" type="url" defaultValue={s.support_url} placeholder="https://wa.me/55..." />
          <span className="field-help">Botão &quot;Falar com o suporte&quot; na página da comunidade. Vazio esconde o botão.</span>
        </div>
        <button className="btn-save" type="submit">Salvar</button>
      </form>
    </>
  );
}
