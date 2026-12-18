'use client';

import { mapLabel, type MapNode } from '../../lib/conjunto-map';
import styles from './ResidentialPlan.module.css';

type Select = (node: MapNode) => void;

function description(node: MapNode) {
    const type = node.row.tipoUnidad || node.row.tipoBloque || node.row.tipoArea || node.row.tipoAnexo;
    return type ? String(type).toLowerCase().replace(/_/g, ' ') : '';
}

function status(node: MapNode) {
    if (node.row.estado === 'INACTIVO') return styles.inactive;
    if (node.row.estadoOcupacion === 'DISPONIBLE') return styles.available;
    if (node.row.estadoOcupacion === 'OCUPADA') return styles.occupied;
    if (node.row.estadoOcupacion === 'MANTENIMIENTO') return styles.maintenance;
    return '';
}

function House() {
    return <span className={styles.house} aria-hidden="true"><span className={styles.houseBase} /><span className={styles.houseRoof} /><span className={styles.houseSide}><span className={styles.sideWindow}/><span className={styles.sideWindow}/></span><span className={styles.houseFront}><span className={styles.window} /><span className={styles.windowSecond} /><span className={styles.door} /><span className={styles.porch}/></span><span className={styles.chimney} /></span>;
}

function AmenityArt({ node }: { node: MapNode }) {
    if (node.row.tipoArea === 'PISCINA') return <span className={styles.pool} aria-hidden="true"><span className={styles.waterSteps}/><span className={styles.poolLadder}/></span>;
    if (node.row.tipoArea === 'PARQUE') return <span className={styles.park} aria-hidden="true"><span /><span /><span /><i className={styles.parkFountain}/><i className={styles.parkBench}/></span>;
    if (node.row.tipoAnexo === 'PARQUEADERO') return <span className={styles.parking} aria-hidden="true"><span /></span>;
    if (node.row.tipoArea === 'GIMNASIO' || node.row.tipoArea === 'SALON_COMUNAL' || node.row.tipoArea === 'CASA_CLUB' || node.row.tipoAnexo === 'BODEGA') return <span className={`${styles.club} ${node.row.tipoAnexo === 'BODEGA' ? styles.warehouse : ''}`} aria-hidden="true"><span className={styles.clubRoof}/><span className={styles.clubFront}/><span className={styles.clubSide}/><span className={styles.clubEntry}/></span>;
    return <House />;
}

function LandscapeDetails() {
    return <span className={styles.landscapeDetails} aria-hidden="true"><span className={styles.tree}/><span className={styles.tree}/><span className={styles.shrub}/><span className={styles.shrub}/><span className={styles.path}/></span>;
}

function Road({ perimeter = false }: { perimeter?: boolean }) {
    return <div className={`${styles.road} ${perimeter ? styles.roadOuter : ''}`} aria-hidden="true"><span className={styles.laneLines}/><span className={styles.crosswalk}/><span className={styles.streetLamp}/><span className={styles.streetLamp}/></div>;
}

function Building({ node, onSelect }: { node: MapNode; onSelect: Select }) {
    const floors = node.children.filter(child => child.resource === 'pisos').slice().sort((a, b) => Number(b.row.numeroNivel) - Number(a.row.numeroNivel));
    const direct = node.children.filter(child => child.resource !== 'pisos');
    const unitCount = direct.length + floors.reduce((total, floor) => total + floor.children.length, 0);
    return <article className={`${styles.parcel} ${styles.towerParcel} ${status(node)}`}>
        <LandscapeDetails />
        <button className={styles.buildingName} type="button" onClick={() => onSelect(node)}>{mapLabel(node)} <i className="pi pi-info-circle" /></button>
        <div className={styles.building}>
            <div className={styles.buildingRoof}><span /><i /></div>
            <div className={styles.facade}>
                {floors.length ? floors.map(floor => <button type="button" key={floor.key} className={`${styles.floor} ${status(floor)}`} onClick={() => onSelect(floor)} title={`${mapLabel(floor)} · ${floor.children.length} unidades: ${floor.children.map(mapLabel).join(', ')}`}><span className={styles.floorWindows} aria-hidden="true"/><span className={styles.floorText}>{mapLabel(floor)}<small>{floor.children.length} {floor.children.length === 1 ? 'unidad' : 'unidades'}</small></span></button>) : <button type="button" className={styles.floor} onClick={() => onSelect(node)}><span className={styles.floorWindows} aria-hidden="true"/><span>Ver edificio</span></button>}
            </div>
            <div className={styles.buildingBase} aria-hidden="true" />
        </div>
        <button type="button" className={styles.parcelLabel} onClick={() => onSelect(node)}>{floors.length} {floors.length === 1 ? 'piso' : 'pisos'} · {unitCount} {unitCount === 1 ? 'unidad' : 'unidades'}</button>
    </article>;
}

function Parcel({ node, onSelect }: { node: MapNode; onSelect: Select }) {
    if (node.resource === 'bloques') return <Building node={node} onSelect={onSelect} />;
    const isHouse = node.resource === 'unidades' && node.row.tipoUnidad === 'CASA';
    const isAmenity = node.resource === 'areas-comunes' || node.resource === 'anexos';
    return <button type="button" className={`${styles.parcel} ${styles.clickParcel} ${status(node)}`} title={`Consultar ${mapLabel(node)}`} onClick={() => onSelect(node)}>
        <LandscapeDetails />
        {node.row.estadoOcupacion != null && <span className={`${styles.occupancyDot} ${status(node)}`} aria-label={String(node.row.estadoOcupacion)} />}
        {isHouse ? <House /> : isAmenity ? <AmenityArt node={node} /> : <span className={styles.otherArt}><i className="pi pi-building" aria-hidden="true" /></span>}
        <strong className={styles.parcelLabel}>{mapLabel(node)}</strong>
        <small className={styles.parcelType}>{node.missingLocation ? 'Ubicación incompleta' : description(node)}</small>
        {node.row.areaM2 != null && <small className={styles.areaLabel}>{Number(node.row.areaM2).toLocaleString('es-EC')} m²</small>}
    </button>;
}

function Plot({ node, onSelect }: { node: MapNode; onSelect: Select }) {
    return <section className={styles.plot}>
        <button type="button" className={styles.plotName} onClick={() => onSelect(node)}><i className="pi pi-map-marker" /> <span>{mapLabel(node)}</span> <i className="pi pi-info-circle" /></button>
        {node.children.length ? <div className={styles.parcelGrid}>{node.children.map(child => <Parcel key={child.key} node={child} onSelect={onSelect} />)}</div> : <p className={styles.empty}>Sin construcciones registradas</p>}
        <Road />
    </section>;
}

function Stage({ node, onSelect }: { node: MapNode; onSelect: Select }) {
    const plots = node.children.filter(child => child.resource === 'manzanas');
    const direct = node.children.filter(child => child.resource !== 'manzanas');
    return <section className={styles.stage}>
        <button type="button" className={styles.stageName} onClick={() => onSelect(node)}><i className="pi pi-map" /> {mapLabel(node)} <i className="pi pi-info-circle" /></button>
        <div className={styles.plotGrid}>{plots.map(plot => <Plot key={plot.key} node={plot} onSelect={onSelect} />)}</div>
        {direct.length > 0 && <div className={styles.direct}><h4>Ubicación directa en la etapa</h4><div className={styles.parcelGrid}>{direct.map(child => <Parcel key={child.key} node={child} onSelect={onSelect} />)}</div></div>}
        {!node.children.length && <p className={styles.empty}>Sin elementos registrados</p>}
    </section>;
}

export default function ResidentialPlan({ nodes, onSelect }: { nodes: MapNode[]; onSelect: Select }) {
    const stages = nodes.filter(node => node.resource === 'etapas');
    const directPlots = nodes.filter(node => node.resource === 'manzanas');
    const amenities = nodes.filter(node => node.resource === 'areas-comunes' || node.resource === 'anexos');
    const direct = nodes.filter(node => !['etapas', 'manzanas', 'areas-comunes', 'anexos'].includes(node.resource));
    return <div className={styles.landscape}>
        <div className={styles.perimeter}>
            {nodes.length > 0 && <Road perimeter />}
            <div className={styles.stageGrid}>{stages.map(stage => <Stage key={stage.key} node={stage} onSelect={onSelect} />)}</div>
            {directPlots.length > 0 && <div className={styles.standalone}><h3>Manzanas sin etapa</h3><div className={styles.plotGrid}>{directPlots.map(plot => <Plot key={plot.key} node={plot} onSelect={onSelect} />)}</div></div>}
            {direct.length > 0 && <div className={styles.standalone}><h3>Ubicación directa en el conjunto</h3><div className={styles.parcelGrid}>{direct.map(node => <Parcel key={node.key} node={node} onSelect={onSelect} />)}</div></div>}
            {amenities.length > 0 && <section className={styles.standalone}><h3>Áreas comunes y anexos</h3><div className={styles.parcelGrid}>{amenities.map(node => <Parcel key={node.key} node={node} onSelect={onSelect} />)}</div></section>}
            {!nodes.length && <p className={styles.empty}>No hay elementos registrados para esta vista.</p>}
            {nodes.length > 0 && <Road perimeter />}
        </div>
    </div>;
}
