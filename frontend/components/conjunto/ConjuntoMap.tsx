'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { ProgressSpinner } from 'primereact/progressspinner';
import Link from 'next/link';
import { listAll } from '../../lib/conjunto-form';
import { buildConjuntoMap, flattenMap, mapLabel, mapResources, resourceNames, type MapData, type MapNode, type MapResource } from '../../lib/conjunto-map';
import styles from './ConjuntoMap.module.css';
import ResidentialPlan from './ResidentialPlan';

const icons: Record<MapResource, string> = { conjuntos: 'pi-map-marker', etapas: 'pi-map', manzanas: 'pi-th-large', bloques: 'pi-building', pisos: 'pi-bars', unidades: 'pi-home', 'areas-comunes': 'pi-sun', anexos: 'pi-car' };
const colors: Record<MapResource, string> = { conjuntos: styles.conjunto, etapas: styles.etapa, manzanas: styles.manzana, bloques: styles.bloque, pisos: styles.piso, unidades: styles.unidad, 'areas-comunes': styles.area, anexos: styles.anexo };
const plural: Record<MapResource, string> = { conjuntos: 'Conjuntos', etapas: 'Etapas', manzanas: 'Manzanas', bloques: 'Bloques / torres', pisos: 'Pisos', unidades: 'Unidades', 'areas-comunes': 'Áreas comunes', anexos: 'Anexos' };
const details: Record<string, string> = { codigo: 'Código', nombre: 'Nombre', descripcion: 'Descripción', direccion: 'Dirección', categoriaProyecto: 'Categoría', tipoProyecto: 'Tipo de proyecto', regimenPropiedad: 'Régimen de propiedad', tipoBloque: 'Tipo de edificio', numeroNivel: 'Número de nivel', tipoUnidad: 'Tipo de unidad', areaM2: 'Área (m²)', alicuotaPct: 'Alícuota (%)', estadoOcupacion: 'Ocupación', tipoArea: 'Tipo de área', capacidadPersonas: 'Capacidad (personas)', tipoAnexo: 'Tipo de anexo', estado: 'Estado' };

function readable(value: unknown) {
    if (typeof value === 'string' && /^[A-Z_]+$/.test(value) && value.length > 1) return value.toLowerCase().replace(/_/g, ' ').replace(/^./, char => char.toUpperCase());
    return String(value ?? '—');
}
function iconFor(node: MapNode) {
    if (node.resource === 'unidades' && node.row.tipoUnidad !== 'CASA') return 'pi-building';
    if (node.resource === 'anexos' && node.row.tipoAnexo === 'BODEGA') return 'pi-box';
    return icons[node.resource];
}
function location(node: MapNode): string {
    const path: string[] = [];
    for (let current = node.parent; current; current = current.parent) path.unshift(mapLabel(current));
    return path.join(' / ');
}

function DetailChildren({ node, onSelect }: { node: MapNode; onSelect: (node: MapNode) => void }) {
    if (!node.children.length) return null;
    return <div className="mt-4"><h3 className="text-base">{node.resource === 'pisos' ? 'Unidades inmobiliarias del piso' : 'Elementos asociados'}</h3><div className={node.resource === 'pisos' ? styles.floorPlan : styles.childGrid}>{node.children.map(child => {
        const occupancy = child.row.estado === 'INACTIVO' ? 'INACTIVO' : child.row.estadoOcupacion;
        const occupancyClass = occupancy === 'DISPONIBLE' ? styles.available : occupancy === 'OCUPADA' ? styles.occupied : occupancy === 'MANTENIMIENTO' ? styles.maintenance : styles.inactive;
        return <button type="button" key={child.key} className={`${styles.detailLink} ${node.resource === 'pisos' ? styles.unitPlan : ''}`} onClick={() => onSelect(child)}><i className={`pi ${iconFor(child)}`} /><span><strong>{mapLabel(child)}</strong><small>{child.row.tipoUnidad ? readable(child.row.tipoUnidad) : resourceNames[child.resource]}</small>{child.row.areaM2 != null && <small>{Number(child.row.areaM2).toLocaleString('es-EC')} m²</small>}{occupancy != null && <small className={`${styles.status} ${occupancyClass}`}>{readable(occupancy)}</small>}</span><i className="pi pi-angle-right" /></button>;
    })}</div></div>;
}

function Tile({ node, onSelect }: { node: MapNode; onSelect: (node: MapNode) => void }) {
    const isContainer = ['etapas', 'manzanas', 'bloques', 'pisos'].includes(node.resource);
    const subtitle = node.row.tipoUnidad || node.row.tipoBloque || node.row.tipoArea || node.row.tipoAnexo;
    const occupancy = node.row.estado === 'INACTIVO' ? 'INACTIVO' : node.row.estadoOcupacion;
    const statusClass = occupancy === 'DISPONIBLE' ? styles.available : occupancy === 'OCUPADA' ? styles.occupied : occupancy === 'MANTENIMIENTO' ? styles.maintenance : styles.inactive;
    return <section className={`${styles.tile} ${colors[node.resource]} ${isContainer ? styles.containerTile : styles.leafTile}`}>
        <button type="button" className={styles.tileButton} onClick={() => onSelect(node)} title={`Consultar ${mapLabel(node)}`}>
            <i className={`pi ${iconFor(node)} ${styles.tileIcon}`} aria-hidden="true" />
            <span className={styles.tileText}>
                <small>{subtitle ? readable(subtitle) : resourceNames[node.resource]}</small>
                <strong>{mapLabel(node)}</strong>
                {node.missingLocation && <small>Ubicación incompleta</small>}
                {occupancy != null && <span className={`${styles.status} ${statusClass}`}>{readable(occupancy)}</span>}
            </span>
            <i className="pi pi-info-circle" aria-hidden="true" />
        </button>
        {node.children.length > 0 ? <div className={styles.childGrid}>{node.children.map(child => <Tile key={child.key} node={child} onSelect={onSelect} />)}</div> : isContainer && <div className={styles.emptyTile}>Sin elementos registrados</div>}
    </section>;
}

export default function ConjuntoMap() {
    const [data, setData] = useState<MapData>({});
    const [failed, setFailed] = useState<MapResource[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRoot, setSelectedRoot] = useState<string | null>(null);
    const [selectedStage, setSelectedStage] = useState<string | null>(null);
    const [zoom, setZoom] = useState(100);
    const [detail, setDetail] = useState<MapNode | null>(null);
    const request = useRef(0);
    const load = useCallback(async () => {
        const id = ++request.current;
        setLoading(true);
        const results = await Promise.allSettled(mapResources.map(resource => listAll(resource)));
        if (id !== request.current) return;
        const next: MapData = {}; const errors: MapResource[] = [];
        results.forEach((result, index) => {
            if (result.status === 'fulfilled') next[mapResources[index]] = result.value;
            else errors.push(mapResources[index]);
        });
        setData(next); setFailed(errors); setDetail(null); setLoading(false);
    }, []);
    useEffect(() => { load(); return () => { request.current++; }; }, [load]);
    const { roots, unlocated } = useMemo(() => buildConjuntoMap(data), [data]);
    const root = roots.find(node => node.key === selectedRoot) || roots[0];
    const stages = root?.children.filter(node => node.resource === 'etapas') || [];
    const stage = stages.find(node => node.key === selectedStage);
    const visible = stage ? [stage] : root?.children || [];
    const all = flattenMap(visible);
    const searchOptions = all.map(node => ({ label: `${mapLabel(node)}${node.row.codigo && node.row.codigo !== mapLabel(node) ? ` · ${node.row.codigo}` : ''} — ${resourceNames[node.resource]}${location(node) ? ` — ${location(node)}` : ''}`, value: node.key }));

    return <div className="card">
        <div className={styles.heading}>
            <div><h1 className="text-3xl mt-0 mb-2">Plano del conjunto</h1><p className="text-600 m-0">Vista residencial interactiva. Selecciona una manzana, vivienda, edificio o piso. Distribución ilustrativa, no a escala.</p></div>
            <Button label="Actualizar" icon="pi pi-refresh" outlined onClick={load} disabled={loading} />
        </div>
        {loading ? <div className="flex justify-content-center p-6" role="status"><ProgressSpinner aria-label="Cargando plano" /></div> : <>
            {failed.length > 0 && <div className={styles.warning} role="alert"><i className="pi pi-exclamation-triangle" /> No se pudieron consultar: {failed.map(resource => plural[resource]).join(', ')}. El plano puede estar incompleto.</div>}
            {root && <>
                <div className={styles.controls}>
                    <div className={styles.selector}><label htmlFor="map-conjunto">Conjunto</label><Dropdown inputId="map-conjunto" className="w-full" value={root.key} options={roots.map(node => ({ label: mapLabel(node), value: node.key }))} onChange={event => { setSelectedRoot(event.value); setSelectedStage(null); }} /></div>
                    <div className={styles.selector}><label htmlFor="map-stage">Etapa</label><Dropdown inputId="map-stage" className="w-full" value={stage?.key || null} options={stages.map(node => ({ label: mapLabel(node), value: node.key }))} placeholder="Todas las etapas" showClear onChange={event => setSelectedStage(event.value || null)} /></div>
                    <div className={styles.selector}><label htmlFor="map-search">Buscar elemento</label><Dropdown inputId="map-search" className="w-full" value={null} filter filterPlaceholder="Nombre o código" options={searchOptions} placeholder="Buscar por nombre o código" emptyFilterMessage="No hay coincidencias" onChange={event => setDetail(all.find(node => node.key === event.value) || null)} /></div>
                </div>
                <div className={styles.stats}>{mapResources.slice(1).map(resource => <div className={styles.stat} key={resource}><i className={`pi ${icons[resource]}`} aria-hidden="true" /><div><strong>{failed.includes(resource) ? '—' : all.filter(node => node.resource === resource).length}</strong><span>{plural[resource]}</span></div></div>)}</div>
                <div className={styles.canvas}>
                    <div className={styles.mapHeader}><button type="button" onClick={() => setDetail(root)}><i className="pi pi-map-marker" /> {mapLabel(root)} <i className="pi pi-info-circle" /></button><div className={styles.zoomControls} role="group" aria-label="Zoom del plano"><button type="button" aria-label="Reducir zoom" disabled={zoom <= 75} onClick={() => setZoom(value => Math.max(75, value - 25))}><i className="pi pi-minus" /></button><button type="button" title="Restablecer zoom" onClick={() => setZoom(100)}>{zoom}%</button><button type="button" aria-label="Aumentar zoom" disabled={zoom >= 175} onClick={() => setZoom(value => Math.min(175, value + 25))}><i className="pi pi-plus" /></button></div></div>
                    <div className={styles.mapViewport}><div style={{ zoom: `${zoom}%`, minWidth: zoom > 100 ? '760px' : undefined }}><ResidentialPlan nodes={visible} onSelect={setDetail} /></div></div>
                    <div className={styles.legend} aria-label="Leyenda de ocupación"><span><i className={styles.available} />Disponible</span><span><i className={styles.occupied} />Ocupada</span><span><i className={styles.maintenance} />Mantenimiento</span><span><i className={styles.inactive} />Inactivo</span></div>
                </div>
            </>}
            {!root && <div className={styles.emptyTile}>{failed.includes('conjuntos') ? 'No se pudo cargar la información del conjunto.' : 'No hay conjuntos registrados.'}</div>}
            {unlocated.length > 0 && <div className={styles.amenities}><h3>Registros con ubicación no disponible</h3><div className={styles.zoneGrid}>{unlocated.map(node => <Tile key={node.key} node={node} onSelect={setDetail} />)}</div></div>}
        </>}
        <Dialog header={detail ? mapLabel(detail) : 'Detalle del elemento'} visible={!!detail} modal style={{ width: 'min(38rem, 95vw)' }} onHide={() => setDetail(null)}>
            {detail?.resource === 'unidades' && <Link className="p-button p-component mb-3" href={`/conjunto/residentes?unidad=${encodeURIComponent(String(detail.row.id))}`}><i className="pi pi-users mr-2" />Gestionar propietarios y ocupación</Link>}
            {detail && <><p className="text-600 mt-0">{resourceNames[detail.resource]}{location(detail) ? ` · ${location(detail)}` : ''}</p>{detail.parent && <Button className="mb-3" text size="small" icon="pi pi-arrow-up" label={`Ver ${mapLabel(detail.parent)}`} onClick={() => setDetail(detail.parent || null)} />}<div className="grid">{Object.entries(details).filter(([key]) => detail.row[key] != null && detail.row[key] !== '').map(([key, label]) => <div className="col-12 sm:col-6" key={key}><span className="block text-500 text-sm mb-1">{label}</span><strong>{readable(detail.row[key])}</strong></div>)}</div><DetailChildren node={detail} onSelect={setDetail} /></>}
        </Dialog>
    </div>;
}
