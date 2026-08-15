"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { situacaoOptions } from "@/lib/constants";
import { useAuthUser } from "@/lib/use-auth-user";
import { clearToken } from "@/services/auth";
import { ApiError } from "@/services/api-client";
import { extractApiMessage } from "@/services/errors";
import {
  deleteFuncionario,
  getFuncionario,
  updateFuncionario,
} from "@/services/funcionarios";
import { deleteOficina, getOficina, updateOficina } from "@/services/oficinas";
import type { Funcionario, Oficina } from "@/types/entities";

interface FuncionarioFormState {
  Nome: string;
  Cpf: string;
  Cargo: string;
  Email: string;
  Senha: string;
  Situacao: string;
}

interface OficinaFormState {
  Nome: string;
  Numero: string;
  Rua: string;
  Cidade: string;
  Cep: string;
  Bairro: string;
  Estado: string;
  Pais: string;
  Complemento: string;
}

const emptyFuncionarioForm: FuncionarioFormState = {
  Nome: "",
  Cpf: "",
  Cargo: "",
  Email: "",
  Senha: "",
  Situacao: "1",
};

const emptyOficinaForm: OficinaFormState = {
  Nome: "",
  Numero: "0",
  Rua: "",
  Cidade: "",
  Cep: "",
  Bairro: "",
  Estado: "",
  Pais: "",
  Complemento: "",
};

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    const apiMessage = extractApiMessage(error.response);

    if (apiMessage) {
      return apiMessage;
    }

    return `${fallback} (${error.message})`;
  }

  if (error instanceof Error && error.message.trim()) {
    return `${fallback} (${error.message})`;
  }

  return fallback;
}

function toFuncionarioForm(funcionario: Funcionario): FuncionarioFormState {
  return {
    Nome: funcionario.Nome ?? "",
    Cpf: funcionario.Cpf ?? "",
    Cargo: funcionario.Cargo ?? "",
    Email: funcionario.Email ?? "",
    Senha: "",
    Situacao: String(funcionario.Situacao ?? 1),
  };
}

function toOficinaForm(oficina: Oficina): OficinaFormState {
  return {
    Nome: oficina.Nome ?? "",
    Numero: String(oficina.Numero ?? 0),
    Rua: oficina.Rua ?? "",
    Cidade: oficina.Cidade ?? "",
    Cep: String(oficina.Cep ?? ""),
    Bairro: oficina.Bairro ?? "",
    Estado: oficina.Estado ?? "",
    Pais: oficina.Pais ?? "",
    Complemento: oficina.Complemento ?? "",
  };
}

function toNumberFromDigits(value: string) {
  const digits = value.replace(/\D/g, "");
  return Number(digits) || 0;
}

function DetailItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-sm font-medium text-slate-900">{value || "-"}</p>
    </div>
  );
}

export function PerfilSection() {
  const router = useRouter();
  const user = useAuthUser();
  const [funcionario, setFuncionario] = useState<Funcionario | null>(null);
  const [oficina, setOficina] = useState<Oficina | null>(null);
  const [funcionarioForm, setFuncionarioForm] =
    useState<FuncionarioFormState>(emptyFuncionarioForm);
  const [oficinaForm, setOficinaForm] = useState<OficinaFormState>(emptyOficinaForm);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isOficinaProfile = user?.role === "Oficina";
  const profileId = isOficinaProfile ? user?.oficinaId ?? user?.id : user?.id;
  const canMutateOwnProfile = isOficinaProfile || user?.role === "Admin";

  useEffect(() => {
    async function loadProfile() {
      if (!user || !profileId) {
        return;
      }

      try {
        setLoading(true);
        setFeedback(null);

        if (isOficinaProfile) {
          const data = await getOficina(profileId);
          setOficina(data);
          setFuncionario(null);

          if (data) {
            setOficinaForm(toOficinaForm(data));
          }
        } else {
          const data = await getFuncionario(profileId);
          setFuncionario(data);
          setOficina(null);

          if (data) {
            setFuncionarioForm(toFuncionarioForm(data));
          }
        }
      } catch (error) {
        setFeedback(getErrorMessage(error, "Nao foi possivel carregar o perfil."));
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [isOficinaProfile, profileId, user]);

  function startEditing() {
    if (!canMutateOwnProfile) {
      setFeedback("O backend atual nao libera edicao da propria conta para funcionario.");
      return;
    }

    if (oficina) {
      setOficinaForm(toOficinaForm(oficina));
    }

    if (funcionario) {
      setFuncionarioForm(toFuncionarioForm(funcionario));
    }

    setFeedback(null);
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setFeedback(null);

    if (oficina) {
      setOficinaForm(toOficinaForm(oficina));
    }

    if (funcionario) {
      setFuncionarioForm(toFuncionarioForm(funcionario));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!profileId) {
      return;
    }

    if (!canMutateOwnProfile) {
      setFeedback("O backend atual nao libera edicao da propria conta para funcionario.");
      return;
    }

    try {
      setSubmitting(true);
      setFeedback(null);

      if (isOficinaProfile && oficina) {
        await updateOficina(profileId, {
          ...oficina,
          Nome: oficinaForm.Nome,
          Numero: Number(oficinaForm.Numero) || 0,
          Rua: oficinaForm.Rua,
          Cidade: oficinaForm.Cidade,
          Cep: toNumberFromDigits(oficinaForm.Cep),
          Bairro: oficinaForm.Bairro,
          Estado: oficinaForm.Estado,
          Pais: oficinaForm.Pais,
          Complemento: oficinaForm.Complemento,
          Senha: "",
        });

        const refreshed = await getOficina(profileId);
        setOficina(refreshed);

        if (refreshed) {
          setOficinaForm(toOficinaForm(refreshed));
        }
      } else if (funcionario) {
        await updateFuncionario(profileId, {
          ...funcionario,
          Nome: funcionarioForm.Nome,
          Cpf: funcionarioForm.Cpf,
          Cargo: funcionarioForm.Cargo,
          Email: funcionarioForm.Email,
          Senha: funcionarioForm.Senha,
          Situacao: Number(funcionarioForm.Situacao),
        });

        const refreshed = await getFuncionario(profileId);
        setFuncionario(refreshed);

        if (refreshed) {
          setFuncionarioForm(toFuncionarioForm(refreshed));
        }
      }

      setEditing(false);
      setFeedback("Perfil atualizado com sucesso.");
    } catch (error) {
      setFeedback(getErrorMessage(error, "Nao foi possivel atualizar o perfil."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteAccount() {
    if (!profileId) {
      return;
    }

    if (!canMutateOwnProfile) {
      setFeedback("O backend atual nao libera exclusao da propria conta para funcionario.");
      return;
    }

    const label = isOficinaProfile ? "esta oficina" : "sua conta";

    if (!window.confirm(`Deseja realmente deletar ${label}?`)) {
      return;
    }

    try {
      setSubmitting(true);
      setFeedback(null);

      if (isOficinaProfile) {
        await deleteOficina(profileId);
      } else {
        await deleteFuncionario(profileId);
      }

      clearToken();
      router.replace("/login");
    } catch (error) {
      setFeedback(getErrorMessage(error, "Nao foi possivel deletar a conta."));
    } finally {
      setSubmitting(false);
    }
  }

  const currentTitle = isOficinaProfile ? "Perfil da oficina" : "Meu perfil";
  const currentDescription = isOficinaProfile
    ? "Atualize os dados cadastrais e de endereco da propria oficina."
    : "Consulte sua conta e altere seus dados pessoais pelo painel.";

  if (loading) {
    return (
      <div className="rounded-2xl border border-blue-100 bg-white p-6 text-sm text-slate-500 shadow-sm">
        Carregando seu perfil...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title={currentTitle}
        description={currentDescription}
        actionSlot={
          <div className="flex flex-wrap items-center gap-3">
            {editing ? (
              <button
                type="button"
                onClick={cancelEditing}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancelar edicao
              </button>
            ) : (
              <button
                type="button"
                onClick={startEditing}
                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Editar conta
              </button>
            )}
            <button
              type="button"
              onClick={handleDeleteAccount}
              disabled={submitting}
              className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
            >
              Deletar conta
            </button>
          </div>
        }
      />

      {feedback && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          {feedback}
        </div>
      )}

      {editing ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          {isOficinaProfile ? (
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-700 md:col-span-2">
                <span>Nome</span>
                <input
                  required
                  value={oficinaForm.Nome}
                  onChange={(event) =>
                    setOficinaForm((prev) => ({ ...prev, Nome: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Numero</span>
                <input
                  type="number"
                  value={oficinaForm.Numero}
                  onChange={(event) =>
                    setOficinaForm((prev) => ({ ...prev, Numero: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>CEP</span>
                <input
                  value={oficinaForm.Cep}
                  onChange={(event) =>
                    setOficinaForm((prev) => ({ ...prev, Cep: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700 md:col-span-2">
                <span>Rua</span>
                <input
                  value={oficinaForm.Rua}
                  onChange={(event) =>
                    setOficinaForm((prev) => ({ ...prev, Rua: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Cidade</span>
                <input
                  value={oficinaForm.Cidade}
                  onChange={(event) =>
                    setOficinaForm((prev) => ({ ...prev, Cidade: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Bairro</span>
                <input
                  value={oficinaForm.Bairro}
                  onChange={(event) =>
                    setOficinaForm((prev) => ({ ...prev, Bairro: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Estado</span>
                <input
                  value={oficinaForm.Estado}
                  onChange={(event) =>
                    setOficinaForm((prev) => ({ ...prev, Estado: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Pais</span>
                <input
                  value={oficinaForm.Pais}
                  onChange={(event) =>
                    setOficinaForm((prev) => ({ ...prev, Pais: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700 md:col-span-2">
                <span>Complemento</span>
                <input
                  value={oficinaForm.Complemento}
                  onChange={(event) =>
                    setOficinaForm((prev) => ({
                      ...prev,
                      Complemento: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-700 md:col-span-2">
                <span>Nome</span>
                <input
                  required
                  value={funcionarioForm.Nome}
                  onChange={(event) =>
                    setFuncionarioForm((prev) => ({ ...prev, Nome: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>CPF</span>
                <input
                  required
                  value={funcionarioForm.Cpf}
                  onChange={(event) =>
                    setFuncionarioForm((prev) => ({ ...prev, Cpf: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Cargo</span>
                <input
                  required
                  value={funcionarioForm.Cargo}
                  onChange={(event) =>
                    setFuncionarioForm((prev) => ({ ...prev, Cargo: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>E-mail</span>
                <input
                  required
                  type="email"
                  value={funcionarioForm.Email}
                  onChange={(event) =>
                    setFuncionarioForm((prev) => ({ ...prev, Email: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Senha</span>
                <input
                  type="password"
                  value={funcionarioForm.Senha}
                  onChange={(event) =>
                    setFuncionarioForm((prev) => ({ ...prev, Senha: event.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Situacao</span>
                <select
                  value={funcionarioForm.Situacao}
                  onChange={(event) =>
                    setFuncionarioForm((prev) => ({
                      ...prev,
                      Situacao: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
                >
                  {situacaoOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? "Salvando..." : "Salvar alteracoes"}
            </button>
          </div>
        </form>
      ) : isOficinaProfile && oficina ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <DetailItem label="Nome" value={oficina.Nome} />
          <DetailItem label="E-mail" value={oficina.Email} />
          <DetailItem label="CNPJ" value={oficina.CNPJ} />
          <DetailItem label="Rua" value={oficina.Rua} />
          <DetailItem label="Numero" value={oficina.Numero} />
          <DetailItem label="Bairro" value={oficina.Bairro} />
          <DetailItem label="Cidade" value={oficina.Cidade} />
          <DetailItem label="Estado" value={oficina.Estado} />
          <DetailItem label="CEP" value={oficina.Cep} />
          <DetailItem label="Pais" value={oficina.Pais} />
          <DetailItem label="Complemento" value={oficina.Complemento ?? ""} />
        </div>
      ) : funcionario ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <DetailItem label="Nome" value={funcionario.Nome} />
          <DetailItem label="E-mail" value={funcionario.Email} />
          <DetailItem label="CPF" value={funcionario.Cpf} />
          <DetailItem label="Cargo" value={funcionario.Cargo} />
          <DetailItem label="Oficina" value={funcionario.IdOficina ?? "-"} />
          <DetailItem
            label="Situacao"
            value={
              situacaoOptions.find((option) => option.value === funcionario.Situacao)
                ?.label ?? "-"
            }
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Perfil nao encontrado.
        </div>
      )}
    </div>
  );
}
