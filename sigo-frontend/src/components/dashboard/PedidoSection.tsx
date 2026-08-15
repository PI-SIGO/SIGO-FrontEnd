"use client";

import { useEffect, useMemo, useState } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAuthUser } from "@/lib/use-auth-user";
import { deletePedido, listPedidos, updatePedidoStatus } from "@/services/pedidos";
import { getErrorMessage } from "@/services/errors";
import type { Pedido } from "@/types/entities";

const statuses = [
  { value: 0, label: "Pendente" },
  { value: 1, label: "Aguardando pecas" },
  { value: 2, label: "Em andamento" },
  { value: 3, label: "Concluido" },
];

function currency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function PedidoSection() {
  const user = useAuthUser();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selected, setSelected] = useState<Pedido | null>(null);
  const canDelete = user?.role === "Admin" || user?.role === "Oficina";

  async function refresh() {
    try {
      setLoading(true);
      setPedidos(await listPedidos());
    } catch (error) {
      setFeedback(getErrorMessage(error, "Nao foi possivel carregar as ordens."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return pedidos;
    return pedidos.filter((pedido) =>
      [pedido.Id, pedido.NomeCliente, pedido.NomeFuncionario, pedido.NomeVeiculo]
        .some((value) => String(value ?? "").toLowerCase().includes(term))
    );
  }, [pedidos, search]);

  async function changeStatus(pedido: Pedido, status: number) {
    try {
      await updatePedidoStatus(pedido.Id, status);
      setFeedback(`Status da ordem #${pedido.Id} atualizado.`);
      await refresh();
    } catch (error) {
      setFeedback(getErrorMessage(error, "Nao foi possivel atualizar o status."));
    }
  }

  async function remove(pedido: Pedido) {
    if (!canDelete || !window.confirm(`Excluir a ordem #${pedido.Id}?`)) return;
    try {
      await deletePedido(pedido.Id);
      setFeedback(`Ordem #${pedido.Id} excluida.`);
      await refresh();
    } catch (error) {
      setFeedback(getErrorMessage(error, "Nao foi possivel excluir a ordem."));
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Ordens de pedido"
        description="Acompanhe valores, responsaveis, veiculos e o andamento de cada ordem."
        actionSlot={<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar ordem" className="w-64 rounded-xl border border-slate-200 px-4 py-2 text-sm" />}
      />
      {feedback && <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">{feedback}</p>}
      <DataTable
        data={filtered}
        getRowId={(item) => item.Id}
        emptyMessage={loading ? "Carregando ordens..." : "Nenhuma ordem encontrada"}
        columns={[
          { header: "Ordem", key: "Id", render: (item) => `#${item.Id}` },
          { header: "Cliente", key: "idCliente", render: (item) => item.NomeCliente || `#${item.idCliente}` },
          { header: "Veiculo", key: "idVeiculo", render: (item) => item.NomeVeiculo || `#${item.idVeiculo}` },
          { header: "Responsavel", key: "idFuncionario", render: (item) => item.NomeFuncionario || `#${item.idFuncionario}` },
          { header: "Total", key: "ValorTotal", align: "right", render: (item) => currency(item.ValorTotal) },
          {
            header: "Status",
            key: "Status",
            render: (item) => (
              <select value={item.Status} onChange={(event) => void changeStatus(item, Number(event.target.value))} className="rounded-lg border border-slate-200 px-2 py-1 text-xs">
                {statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
              </select>
            ),
          },
          {
            header: "Acoes",
            key: "Id",
            render: (item) => (
              <div className="flex gap-2 text-xs">
                <button type="button" onClick={() => setSelected(item)} className="rounded-lg border border-blue-200 px-3 py-1 font-medium text-blue-600">Detalhes</button>
                {canDelete && <button type="button" onClick={() => void remove(item)} className="rounded-lg border border-rose-200 px-3 py-1 font-medium text-rose-600">Excluir</button>}
              </div>
            ),
          },
        ]}
      />

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button type="button" aria-label="Fechar" className="absolute inset-0 bg-slate-950/45" onClick={() => setSelected(null)} />
          <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div><p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-600">Ordem de pedido</p><h3 className="mt-2 text-2xl font-semibold text-slate-900">#{selected.Id}</h3></div>
              <button type="button" onClick={() => setSelected(null)} className="text-sm text-slate-500">Fechar</button>
            </div>
            <dl className="mt-6 grid gap-4 rounded-2xl bg-slate-50 p-5 sm:grid-cols-2">
              <div><dt className="text-xs uppercase text-slate-400">Inicio</dt><dd className="mt-1 font-medium text-slate-800">{selected.DataInicio || "-"}</dd></div>
              <div><dt className="text-xs uppercase text-slate-400">Fim</dt><dd className="mt-1 font-medium text-slate-800">{selected.DataFim || "-"}</dd></div>
              <div><dt className="text-xs uppercase text-slate-400">Servicos</dt><dd className="mt-1 font-medium text-slate-800">{selected.Pedido_Servicos.length}</dd></div>
              <div><dt className="text-xs uppercase text-slate-400">Pecas</dt><dd className="mt-1 font-medium text-slate-800">{selected.Pedido_Pecas.length}</dd></div>
              <div className="sm:col-span-2"><dt className="text-xs uppercase text-slate-400">Observacao</dt><dd className="mt-1 text-slate-700">{selected.Observacao || "Sem observacoes."}</dd></div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
