import type { Row } from './conjunto-form';

export const mapResources = ['conjuntos', 'etapas', 'manzanas', 'bloques', 'pisos', 'unidades', 'areas-comunes', 'anexos'] as const;
export type MapResource = typeof mapResources[number];
export type MapNode = { key: string; resource: MapResource; row: Row; children: MapNode[]; parent?: MapNode; missingLocation?: boolean };
export type MapData = Partial<Record<MapResource, Row[]>>;

export const resourceNames: Record<MapResource, string> = {
    conjuntos: 'Conjunto', etapas: 'Etapa', manzanas: 'Manzana', bloques: 'Bloque / torre', pisos: 'Piso / nivel',
    unidades: 'Unidad inmobiliaria', 'areas-comunes': 'Área común', anexos: 'Anexo'
};

const parentFields: Record<MapResource, [string, MapResource][]> = {
    conjuntos: [], etapas: [['conjuntoId', 'conjuntos']], manzanas: [['etapaId', 'etapas'], ['conjuntoId', 'conjuntos']],
    bloques: [['manzanaId', 'manzanas'], ['etapaId', 'etapas'], ['conjuntoId', 'conjuntos']],
    pisos: [['bloqueId', 'bloques']],
    unidades: [['pisoId', 'pisos'], ['bloqueId', 'bloques'], ['manzanaId', 'manzanas'], ['etapaId', 'etapas'], ['conjuntoId', 'conjuntos']],
    'areas-comunes': [['conjuntoId', 'conjuntos']], anexos: [['conjuntoId', 'conjuntos']]
};

export function mapLabel(node: MapNode): string {
    if (node.resource === 'pisos' && node.row.numeroNivel != null) return `Piso ${node.row.numeroNivel}`;
    return String(node.row.nombre || node.row.codigo || resourceNames[node.resource]);
}

export function buildConjuntoMap(data: MapData) {
    const nodes = new Map<string, MapNode>();
    for (const resource of mapResources) {
        for (const row of data[resource] || []) {
            if (row.id == null) continue;
            const key = `${resource}:${row.id}`;
            nodes.set(key, { key, resource, row, children: [] });
        }
    }
    const roots: MapNode[] = [];
    const unlocated: MapNode[] = [];
    nodes.forEach(node => {
        if (node.resource === 'conjuntos') { roots.push(node); return; }
        // The API stores the immediate location rather than duplicating ancestors.
        const fields = parentFields[node.resource].filter(([field]) => node.row[field] != null && node.row[field] !== '');
        const parent = fields.length ? nodes.get(`${fields[0][1]}:${node.row[fields[0][0]]}`) : undefined;
        if (parent) { parent.children.push(node); node.parent = parent; return; }
        node.missingLocation = true;
        const fallback = node.row.conjuntoId != null ? nodes.get(`conjuntos:${node.row.conjuntoId}`) : undefined;
        if (fallback) { fallback.children.push(node); node.parent = fallback; }
        else unlocated.push(node);
    });
    const sortNodes = (items: MapNode[]) => {
        items.sort((a, b) => mapResources.indexOf(a.resource) - mapResources.indexOf(b.resource) || mapLabel(a).localeCompare(mapLabel(b), 'es', { numeric: true }));
        items.forEach(node => sortNodes(node.children));
    };
    sortNodes(roots);
    sortNodes(unlocated);
    return { roots, unlocated };
}

export function flattenMap(nodes: MapNode[]): MapNode[] {
    return nodes.flatMap(node => [node, ...flattenMap(node.children)]);
}
