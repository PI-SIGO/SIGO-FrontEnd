import { ApiResponse, Oficina } from "@/types/entities";
import { buildBackendUrl } from "@/lib/config";
import { apiFetch } from "./api-client";
import { unwrapArray, unwrapData } from "./service-utils";

const BASE_URL = buildBackendUrl("oficinas");

type RawOficina = Partial<Oficina> & {
  id?: number;
  nome?: string;
  cnpj?: string;
  email?: string;
  numero?: number;
  rua?: string;
  cidade?: string;
  cep?: number | string;
  bairro?: string;
  estado?: string;
  pais?: string;
  complemento?: string;
  situacao?: number;
  senha?: string;
};

function normalizeOficina(oficina: RawOficina): Oficina {
  return {
    Id: oficina.Id ?? oficina.id ?? 0,
    Nome: oficina.Nome ?? oficina.nome ?? "",
    CNPJ: oficina.CNPJ ?? oficina.cnpj ?? "",
    Email: oficina.Email ?? oficina.email ?? "",
    Numero: oficina.Numero ?? oficina.numero ?? 0,
    Rua: oficina.Rua ?? oficina.rua ?? "",
    Cidade: oficina.Cidade ?? oficina.cidade ?? "",
    Cep: oficina.Cep ?? oficina.cep ?? "",
    Bairro: oficina.Bairro ?? oficina.bairro ?? "",
    Estado: oficina.Estado ?? oficina.estado ?? "",
    Pais: oficina.Pais ?? oficina.pais ?? "",
    Complemento: oficina.Complemento ?? oficina.complemento ?? "",
    Situacao: oficina.Situacao ?? oficina.situacao ?? 1,
    Senha: oficina.Senha ?? oficina.senha ?? "",
  };
}

export async function listOficinas(): Promise<Oficina[]> {
  const payload = await apiFetch(BASE_URL);
  return unwrapArray<RawOficina>(payload).map(normalizeOficina);
}

export async function getOficina(id: number): Promise<Oficina | null> {
  const payload = await apiFetch(`${BASE_URL}/${id}`);
  const oficina = unwrapData<RawOficina>(payload);
  return oficina ? normalizeOficina(oficina) : null;
}

export async function updateOficina(
  id: number,
  oficina: Partial<Oficina>
): Promise<ApiResponse<Oficina>> {
  return apiFetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(oficina),
  });
}

export async function deleteOficina(id: number): Promise<ApiResponse<null>> {
  return apiFetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}
