"use client";

import { Search } from "@/components/p/icons";
import { useState } from "react";
import { CardGravacao } from "./ui";

export type GravItem = { id: string; titulo: string; meta: string; thumb: string | null };

export function GravacoesGrade({ itens }: { itens: GravItem[] }) {
  const [q, setQ] = useState("");
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const lista = q.trim() ? itens.filter((i) => norm(i.titulo).includes(norm(q.trim()))) : itens;
  return (
    <>
      <div className="p-filtros-row">
        <div className="p-filtros">
          <button type="button" className="p-filtro" aria-pressed="true">Todas</button>
        </div>
        <label className="p-busca-sm">
          <Search />
          <span className="sr-only">Buscar gravação</span>
          <input type="search" placeholder="Buscar gravação" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      {lista.length === 0 ? (
        <div className="p-card p-vazio">{itens.length ? "Nenhuma gravação com esse nome." : "Ainda não tem gravação publicada. Elas aparecem aqui depois de cada live."}</div>
      ) : (
        <div className="p-grade-grav">
          {lista.map((i) => (
            <CardGravacao key={i.id} href={`/gravacoes/${i.id}`} categoria="LIVE GRAVADA" titulo={i.titulo} meta={i.meta} thumb={i.thumb} />
          ))}
        </div>
      )}
    </>
  );
}
