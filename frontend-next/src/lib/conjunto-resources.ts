export const conjuntoRole = 'GESTOR_CONJUNTO';

export const conjuntoSections = {
  'actualizar-conjunto': 'Actualizar información del conjunto',
  'gestion-etapas': 'Gestión de etapas',
  'gestion-manzanas': 'Gestión de manzanas',
  'gestion-viviendas': 'Gestión de viviendas',
  'gestion-bloques-torres': 'Gestión de bloques y torres',
  inactivos: 'Inactivos',
} as const;

export type ConjuntoSection = keyof typeof conjuntoSections;

export function isConjuntoSection(section: string): section is ConjuntoSection {
  return Object.hasOwn(conjuntoSections, section);
}

export const conjuntoResources = ['conjuntos', 'etapas', 'manzanas', 'bloques', 'pisos', 'unidades'] as const;
export type ConjuntoResource = typeof conjuntoResources[number];

export interface ConjuntoRow {
  id: string;
  codigo: string | null;
  estado: 'ACTIVO' | 'INACTIVO';
  nombre?: string | null;
  descripcion?: string | null;
  conjuntoId?: string | null;
  etapaId?: string | null;
  manzanaId?: string | null;
  bloqueId?: string | null;
  pisoId?: string | null;
  tipoBloque?: string;
  tipoUnidad?: string;
  numeroNivel?: number;
  [key: string]: unknown;
}

export interface ConjuntoPage {
  datos: ConjuntoRow[];
  totalPaginas: number;
}

export const conjuntoCollator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
