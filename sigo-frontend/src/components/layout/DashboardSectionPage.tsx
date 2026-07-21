import { redirect } from "next/navigation";

interface DashboardSectionPageProps {
  sectionId: string;
}

const sectionRouteMap: Record<string, string> = {
  "visao-geral": "/visao-geral",
  perfil: "/perfil",
  clientes: "/clientes",
  equipe: "/funcionarios",
  funcionarios: "/funcionarios",
  servicos: "/servicos",
  veiculos: "/veiculos",
  marcas: "/marcas",
  cores: "/veiculos",
};

export function DashboardSectionPage({
  sectionId,
}: DashboardSectionPageProps) {
  return redirect(sectionRouteMap[sectionId] ?? "/visao-geral");
}
