import { AdminTabs } from "@/components/admin/admin-tabs";
import { BannerPagina } from "@/components/p/ui";
import { requireAdmin } from "@/lib/admin";
import { isDemo } from "@/lib/env";

export const metadata = { title: "Painel admin | Método Paulo Recomenda", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <BannerPagina rotulo="PAINEL ADMIN" titulo="Visão geral da" destaque="plataforma" descricao="Publique módulos, agende lives e acompanhe os alunos com acesso." />
      {isDemo && <p className="p-msg p-msg--ok">Modo demonstração: as mudanças aparecem na área, mas somem quando o servidor reinicia. Nada é gravado no banco.</p>}
      <AdminTabs />
      <div className="admin p-admin">{children}</div>
    </>
  );
}
