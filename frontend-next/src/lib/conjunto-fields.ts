import type { ConjuntoResource, ConjuntoRow } from './conjunto-resources';

type Field = {
  key: string; label: string; required?: boolean; values?: [string, string][];
  maxLength?: number; number?: { min?: number; max?: number; step: number };
};

const code: Field = { key: 'codigo', label: 'Código', required: true, maxLength: 40 };
const name: Field = { key: 'nombre', label: 'Nombre', maxLength: 150 };
const description: Field = { key: 'descripcion', label: 'Descripción', maxLength: 700 };
const status: Field = { key: 'estado', label: 'Estado', values: [['ACTIVO', 'Activo'], ['INACTIVO', 'Inactivo']] };

export const conjuntoForms: Record<ConjuntoResource, { title: string; fields: Field[]; columns: string[] }> = {
  conjuntos: { title: 'Información del conjunto', columns: ['codigo', 'nombre', 'tipoProyecto'], fields: [
    code, { ...name, maxLength: 180, required: true },
    { key: 'categoriaProyecto', label: 'Categoría', required: true,
      values: [['CONJUNTO', 'Conjunto'], ['RESIDENCIAL', 'Residencial'], ['URBANIZACION', 'Urbanización'], ['CONDOMINIO', 'Condominio']] },
    { key: 'tipoProyecto', label: 'Tipo de proyecto', required: true,
      values: [['MIXTO', 'Mixto'], ['HORIZONTAL', 'Horizontal'], ['VERTICAL', 'Vertical']] },
    { key: 'direccion', label: 'Dirección', maxLength: 255 },
    { key: 'regimenPropiedad', label: 'Régimen de propiedad', maxLength: 120 },
    { ...description, maxLength: 1000 }, status,
  ] },
  etapas: { title: 'Etapas', columns: ['codigo', 'nombre'], fields: [code, { ...name, required: true }, description, status] },
  manzanas: { title: 'Manzanas', columns: ['codigo', 'nombre'], fields: [code, name, description, status] },
  bloques: { title: 'Bloques y torres', columns: ['codigo', 'nombre', 'tipoBloque'], fields: [
    code, name, { key: 'tipoBloque', label: 'Tipo', required: true, values: [['BLOQUE', 'Bloque'], ['TORRE', 'Torre']] }, description, status,
  ] },
  pisos: { title: 'Pisos y niveles', columns: ['numeroNivel', 'codigo'], fields: [
    { key: 'numeroNivel', label: 'Nivel', required: true, number: { step: 1, min: -2147483648, max: 2147483647 } },
    { ...code, required: false }, description, status,
  ] },
  unidades: { title: 'Unidades inmobiliarias', columns: ['codigo', 'tipoUnidad', 'areaM2', 'estadoOcupacion'], fields: [
    code, { key: 'tipoUnidad', label: 'Tipo de unidad', required: true,
      values: [['CASA', 'Casa'], ['DEPARTAMENTO', 'Departamento'], ['SUITE', 'Suite'], ['PISO_COMPLETO', 'Piso completo']] },
    { key: 'areaM2', label: 'Área (m²)', number: { min: 0, max: 9999999999.99, step: .01 } },
    { key: 'alicuotaPct', label: 'Alícuota (%)', number: { min: 0, max: 100, step: .0001 } },
    { key: 'estadoOcupacion', label: 'Ocupación', values: [['DISPONIBLE', 'Disponible'], ['OCUPADA', 'Ocupada'], ['MANTENIMIENTO', 'Mantenimiento']] },
    description, status,
  ] },
};

export function fieldValue(row: ConjuntoRow, field: Field) {
  return field.values?.find(([value]) => value === row[field.key])?.[1] ?? String(row[field.key] ?? '—');
}
