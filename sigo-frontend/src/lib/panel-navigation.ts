import { appSections } from "@/lib/app-sections";
import type { UserRole } from "@/types/entities";

export interface PanelNavItem {
  href: string;
  label: string;
  icon: string;
  title: string;
  subtitle: string;
}

const visibleSectionIds = new Set([
  "inicio",
  "perfil",
  "clientes",
  "funcionarios",
  "servicos",
  "estoque",
  "pedidos",
  "veiculos",
  "marcas",
]);

const sectionIdsByRole: Record<UserRole, string[]> = {
  Admin: ["inicio", "clientes", "funcionarios", "veiculos", "servicos", "estoque", "pedidos", "marcas", "perfil"],
  Oficina: ["inicio", "clientes", "funcionarios", "veiculos", "servicos", "estoque", "pedidos", "marcas", "perfil"],
  Funcionario: ["clientes", "veiculos", "servicos", "estoque", "pedidos", "perfil"],
  Cliente: [],
};

function buildPanelNavigation(sectionIds: string[]) {
  const allowedIds = new Set(sectionIds);

  return appSections
    .filter((section) => visibleSectionIds.has(section.id) && allowedIds.has(section.id))
    .map((section) => ({
      href: section.href,
      label: section.label,
      icon: section.icon,
      title: section.title,
      subtitle: section.subtitle,
    }));
}

export const panelNavigation: PanelNavItem[] = buildPanelNavigation(sectionIdsByRole.Admin);

export function getPanelNavigation(role?: UserRole | null) {
  if (!role) {
    return panelNavigation;
  }

  return buildPanelNavigation(sectionIdsByRole[role]);
}

export function getPanelMeta(pathname: string, role?: UserRole | null) {
  const navigation = getPanelNavigation(role);

  return (
    navigation.find((item) => pathname === item.href) ??
    panelNavigation.find((item) => pathname === item.href) ??
    navigation[0] ??
    panelNavigation[0]
  );
}
