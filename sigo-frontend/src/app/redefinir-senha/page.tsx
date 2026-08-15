"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import {
  changeClientePassword,
  clearToken,
  getUserFromToken,
  loginCliente,
  loginFuncionario,
  loginOficina,
  setToken,
} from "@/services/auth";
import { getFuncionario, updateFuncionario } from "@/services/funcionarios";
import { getOficina, updateOficina } from "@/services/oficinas";
import { getErrorMessage } from "@/services/errors";

type AccountType = "Cliente" | "Funcionario" | "Oficina" | "Admin";

export default function RedefinirSenhaPage() {
  const [accountType, setAccountType] = useState<AccountType>("Cliente");
  const [identifier, setIdentifier] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setSuccess(false);

    if (newPassword.length < 8) {
      setFeedback("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }

    if (newPassword !== confirmation) {
      setFeedback("A confirmacao nao corresponde a nova senha.");
      return;
    }

    if (newPassword === currentPassword) {
      setFeedback("A nova senha precisa ser diferente da senha atual.");
      return;
    }

    try {
      setLoading(true);
      const token = accountType === "Cliente"
        ? await loginCliente(identifier, currentPassword)
        : accountType === "Oficina"
          ? await loginOficina(identifier, currentPassword)
          : await loginFuncionario(identifier, currentPassword);

      setToken(token);
      const user = getUserFromToken(token);
      if (!user) throw new Error("Nao foi possivel validar a conta.");

      if (accountType === "Cliente") {
        await changeClientePassword(currentPassword, newPassword);
      } else if (accountType === "Oficina") {
        const oficina = await getOficina(user.oficinaId ?? user.id);
        if (!oficina) throw new Error("Oficina nao encontrada.");
        await updateOficina(oficina.Id, { ...oficina, Senha: newPassword });
      } else if (accountType === "Admin" && user.role === "Admin") {
        const admin = await getFuncionario(user.id);
        if (!admin) throw new Error("Administrador nao encontrado.");
        await updateFuncionario(admin.Id, { ...admin, Senha: newPassword });
      } else {
        throw new Error("Funcionarios devem solicitar a redefinicao a oficina responsavel.");
      }

      clearToken();
      setCurrentPassword("");
      setNewPassword("");
      setConfirmation("");
      setSuccess(true);
      setFeedback("Senha redefinida. Entre novamente com a nova credencial.");
    } catch (error) {
      clearToken();
      setFeedback(getErrorMessage(error, "Nao foi possivel redefinir a senha."));
    } finally {
      setLoading(false);
    }
  }

  const employeeHelp = accountType === "Funcionario";

  return (
    <AuthShell
      eyebrow="Seguranca da conta"
      title="Redefina sua senha com validacao da credencial atual."
      description="O fluxo usa os mecanismos de autenticacao e atualizacao ja protegidos pela API do SIGO."
      footer={<p className="mt-8 text-center text-sm text-slate-500"><Link href="/login" className="font-semibold text-blue-600">Voltar para o login</Link></p>}
    >
      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Tipo de conta</span>
          <select value={accountType} onChange={(event) => setAccountType(event.target.value as AccountType)} className="w-full rounded-2xl border border-blue-100 bg-blue-50/40 px-4 py-3.5">
            <option value="Cliente">Cliente</option>
            <option value="Funcionario">Funcionario</option>
            <option value="Oficina">Oficina</option>
            <option value="Admin">Administrador</option>
          </select>
        </label>

        {employeeHelp ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
            Por seguranca, a API permite que somente a oficina ou um administrador redefina a senha de funcionarios. Solicite a alteracao ao responsavel pela sua oficina.
          </div>
        ) : (
          <>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>{accountType === "Cliente" ? "CPF/CNPJ" : "E-mail"}</span>
              <input required value={identifier} onChange={(event) => setIdentifier(event.target.value)} autoComplete="username" className="w-full rounded-2xl border border-blue-100 bg-blue-50/40 px-4 py-3.5" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Senha atual</span>
              <input required type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" className="w-full rounded-2xl border border-blue-100 bg-blue-50/40 px-4 py-3.5" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Nova senha</span><input required minLength={8} type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" className="w-full rounded-2xl border border-blue-100 bg-blue-50/40 px-4 py-3.5" /></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Confirmar senha</span><input required minLength={8} type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" className="w-full rounded-2xl border border-blue-100 bg-blue-50/40 px-4 py-3.5" /></label>
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-2xl bg-blue-600 px-4 py-4 text-sm font-semibold text-white disabled:opacity-60">{loading ? "Validando..." : "Redefinir senha"}</button>
          </>
        )}

        {feedback && <p aria-live="polite" className={`rounded-2xl border px-4 py-3 text-sm ${success ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"}`}>{feedback}</p>}
      </form>
    </AuthShell>
  );
}
