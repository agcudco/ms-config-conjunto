export type Row = Record<string, unknown>;
export type Field = { key: string; label: string; required?: boolean; type?: 'number' | 'date'; options?: string[] };
export const hierarchy = ['conjuntoId', 'etapaId', 'manzanaId', 'bloqueId', 'pisoId'];
export const relations = [
    { key: 'conjuntoId', resource: 'conjuntos', label: 'Conjunto' },
    { key: 'etapaId', resource: 'etapas', label: 'Etapa' },
    { key: 'manzanaId', resource: 'manzanas', label: 'Manzana' },
    { key: 'bloqueId', resource: 'bloques', label: 'Bloque / Torre' },
    { key: 'pisoId', resource: 'pisos', label: 'Piso / Nivel' }
];
export const definitions: Record<string, { title: string; relations: string[]; fields: Field[] }> = {
    conjuntos: { title: 'Información del conjunto', relations: [], fields: [{ key: 'codigo', label: 'Código', required: true }, { key: 'nombre', label: 'Nombre', required: true }, { key: 'direccion', label: 'Dirección' }, { key: 'categoriaProyecto', label: 'Categoría', required: true, options: ['URBANIZACION', 'CONJUNTO', 'RESIDENCIAL', 'CONDOMINIO'] }, { key: 'tipoProyecto', label: 'Tipo de proyecto', required: true, options: ['HORIZONTAL', 'VERTICAL', 'MIXTO'] }, { key: 'regimenPropiedad', label: 'Régimen de propiedad' }] },
    etapas: { title: 'Gestión de etapas', relations: ['conjuntoId'], fields: [] },
    manzanas: { title: 'Gestión de manzanas', relations: ['conjuntoId', 'etapaId'], fields: [{ key: 'nombre', label: 'Nombre de manzana', required: true }] },
    bloques: { title: 'Gestión de bloques y torres', relations: ['conjuntoId', 'etapaId', 'manzanaId'], fields: [{ key: 'codigo', label: 'Código', required: true }, { key: 'nombre', label: 'Nombre' }, { key: 'tipoBloque', label: 'Tipo', required: true, options: ['BLOQUE', 'TORRE'] }] },
    pisos: { title: 'Gestión de pisos / niveles', relations: ['conjuntoId', 'etapaId', 'manzanaId', 'bloqueId'], fields: [{ key: 'numeroNivel', label: 'Número de nivel', type: 'number', required: true }, { key: 'codigo', label: 'Código' }] },
    unidades: { title: 'Gestión de unidades inmobiliarias', relations: [...hierarchy], fields: [{ key: 'codigo', label: 'Código', required: true }, { key: 'tipoUnidad', label: 'Tipo', required: true, options: ['CASA', 'DEPARTAMENTO', 'SUITE', 'PISO_COMPLETO'] }, { key: 'areaM2', label: 'Área m²', type: 'number' }, { key: 'alicuotaPct', label: 'Alícuota %', type: 'number' }, { key: 'estadoOcupacion', label: 'Ocupación', options: ['DISPONIBLE', 'OCUPADA', 'MANTENIMIENTO'] }] },
    anexos: { title: 'Anexos', relations: ['conjuntoId'], fields: [{ key: 'codigo', label: 'Código', required: true }, { key: 'tipoAnexo', label: 'Tipo', required: true, options: ['PARQUEADERO', 'BODEGA'] }] },
    'areas-comunes': { title: 'Áreas comunes', relations: ['conjuntoId'], fields: [{ key: 'codigo', label: 'Código', required: true }, { key: 'nombre', label: 'Nombre', required: true }, { key: 'tipoArea', label: 'Tipo', required: true, options: ['CASA_CLUB', 'PISCINA', 'PARQUE', 'GIMNASIO', 'SALON_COMUNAL', 'OTRO'] }, { key: 'capacidadPersonas', label: 'Capacidad', type: 'number' }] }
};
export const endpointFor = (resource: string) => ({ conjunto: 'conjuntos', 'unidades-inmobiliarias': 'unidades' }[resource] || resource);
export async function listAll(resource: string): Promise<Row[]> {
    let page = 1; let pages = 1; const rows: Row[] = [];
    do {
        const response = await fetch(`/api/backend/conjunto/${resource}?pagina=${page}&tamano=100`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`No se pudo cargar ${resource}.`);
        const data = await response.json();
        rows.push(...(Array.isArray(data) ? data : data.datos || []));
        pages = data.totalPaginas || 1; page++;
    } while (page <= pages);
    return rows.sort((a, b) => String(a.nombre || a.codigo || a.numeroNivel).localeCompare(String(b.nombre || b.codigo || b.numeroNivel), 'es', { numeric: true }));
}
export function toPayload(endpoint: string, form: Record<string, string>) {
    const config = definitions[endpoint];
    const keys = [...config.fields.map(field => field.key), ...config.relations, 'descripcion', 'estado'];
    if (endpoint === 'pisos') { keys.splice(0, keys.length, 'bloqueId', 'numeroNivel', 'codigo', 'descripcion', 'estado'); }
    const result: Row = {};
    for (const key of keys) {
        const field = config.fields.find(item => item.key === key);
        result[key] = form[key] ? field?.type === 'number' ? Number(form[key]) : form[key] : key.endsWith('Id') ? null : undefined;
    }
    // These values are assigned sequentially by the backend.
    if (endpoint === 'etapas') { delete result.codigo; delete result.nombre; }
    return result;
}
