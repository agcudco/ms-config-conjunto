export interface MenuItem {
  id: string;
  label: string;
  icon?: string;
  url?: string;
  items?: MenuItem[];
}

export interface RoleNavigation {
  rol: string;
  imagenUrl: string | null;
  modulos: { id: string; nombre: string }[];
  items: MenuItem[];
}
