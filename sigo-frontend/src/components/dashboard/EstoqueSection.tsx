"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { createPeca, deletePeca, listPecas, updatePeca } from "@/services/pecas";
import { getErrorMessage } from "@/services/errors";
import type { Peca } from "@/types/entities";

type FormState = Omit<Peca, "Id" | "IdOficina">;

const initialForm: FormState = {
  Nome: "",
  Descricao: "",
  Valor: 0,
  Quantidade: 0,
  QuantidadeEstoque: 0,
  EAN: "",
  Garantia: new Date().toISOString().slice(0, 10),
  Unidade: 1,
  IdMarca: 0,
  DataAquisicao: new Date().toISOString().slice(0, 10),
  Fornecedor: "",
};

function currency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function EstoqueSection() {
  const [pecas, setPecas] = useState<Peca[]>([]);
  const [form, setForm] = useState<FormState>(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function refresh() {
    try {
      setLoading(true);
      setPecas(await listPecas());
    } catch (error) {
      setFeedback(getErrorMessage(error, "Nao foi possivel carregar o estoque."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return pecas;
    return pecas.filter((peca) =>
      [peca.Nome, peca.Descricao, peca.EAN, peca.Fornecedor]
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [pecas, search]);

  function openCreate() {
    setEditingId(null);
    setForm(initialForm);
    setShowModal(true);
  }

  function openEdit(peca: Peca) {
    setEditingId(peca.Id);
    setForm({
      Nome: peca.Nome,
      Descricao: peca.Descricao,
      Valor: peca.Valor,
      Quantidade: peca.Quantidade,
      QuantidadeEstoque: peca.QuantidadeEstoque,
      EAN: peca.EAN,
      Garantia: peca.Garantia,
      Unidade: peca.Unidade,
      IdMarca: peca.IdMarca,
      DataAquisicao: peca.DataAquisicao,
      Fornecedor: peca.Fornecedor,
    });
    setShowModal(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setSubmitting(true);
      setFeedback(null);
      if (editingId) {
        await updatePeca(editingId, form);
        setFeedback("Item atualizado com sucesso.");
      } else {
        await createPeca(form);
        setFeedback("Item adicionado ao estoque.");
      }
      setShowModal(false);
      await refresh();
    } catch (error) {
      setFeedback(getErrorMessage(error, "Nao foi possivel salvar o item."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(peca: Peca) {
    if (!window.confirm(`Remover ${peca.Nome} do estoque?`)) return;
    try {
      await deletePeca(peca.Id);
      setFeedback("Item removido do estoque.");
      await refresh();
    } catch (error) {
      setFeedback(getErrorMessage(error, "Nao foi possivel remover o item."));
    }
  }

  function setNumber(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: Number(value) || 0 }));
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Estoque"
        description="Controle pecas, quantidades, fornecedores e valores da oficina."
        actionSlot={
          <div className="flex flex-wrap gap-3">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar no estoque"
              className="w-64 rounded-xl border border-slate-200 px-4 py-2 text-sm"
            />
            <button type="button" onClick={openCreate} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
              Novo item
            </button>
          </div>
        }
      />

      {feedback && <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">{feedback}</p>}

      <DataTable
        data={filtered}
        getRowId={(item) => item.Id}
        emptyMessage={loading ? "Carregando estoque..." : "Nenhum item encontrado"}
        columns={[
          { header: "Peca", key: "Nome" },
          { header: "EAN", key: "EAN" },
          { header: "Fornecedor", key: "Fornecedor" },
          { header: "Disponivel", key: "QuantidadeEstoque", align: "right" },
          { header: "Valor", key: "Valor", align: "right", render: (item) => currency(item.Valor) },
          {
            header: "Acoes",
            key: "Id",
            render: (item) => (
              <div className="flex gap-2 text-xs">
                <button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-blue-200 px-3 py-1 font-medium text-blue-600">Editar</button>
                <button type="button" onClick={() => void handleDelete(item)} className="rounded-lg border border-rose-200 px-3 py-1 font-medium text-rose-600">Remover</button>
              </div>
            ),
          },
        ]}
      />

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button type="button" aria-label="Fechar" className="absolute inset-0 bg-slate-950/45" onClick={() => setShowModal(false)} />
          <div className="relative z-10 max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-600">Estoque</p>
                <h3 className="mt-2 text-xl font-semibold text-slate-900">{editingId ? "Editar item" : "Novo item"}</h3>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-sm text-slate-500">Fechar</button>
            </div>
            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              {(["Nome", "Descricao", "EAN", "Fornecedor"] as const).map((field) => (
                <label key={field} className="space-y-2 text-sm font-medium text-slate-700">
                  <span>{field}</span>
                  <input required value={String(form[field])} onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-2" />
                </label>
              ))}
              {(["Valor", "Quantidade", "QuantidadeEstoque", "Unidade", "IdMarca"] as const).map((field) => (
                <label key={field} className="space-y-2 text-sm font-medium text-slate-700">
                  <span>{field === "QuantidadeEstoque" ? "Quantidade em estoque" : field === "IdMarca" ? "ID da marca" : field}</span>
                  <input type="number" min="0" step={field === "Valor" ? "0.01" : "1"} value={form[field]} onChange={(event) => setNumber(field, event.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2" />
                </label>
              ))}
              {(["Garantia", "DataAquisicao"] as const).map((field) => (
                <label key={field} className="space-y-2 text-sm font-medium text-slate-700">
                  <span>{field === "DataAquisicao" ? "Data de aquisicao" : field}</span>
                  <input type="date" value={form[field]?.slice(0, 10)} onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-2" />
                </label>
              ))}
              <div className="flex justify-end gap-3 md:col-span-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm">Cancelar</button>
                <button type="submit" disabled={submitting} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{submitting ? "Salvando..." : "Salvar item"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
