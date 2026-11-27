'use client';

import { useMemo, useState } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { conjuntoForms, fieldValue } from '../lib/conjunto-fields';
import { conjuntoCollator, type ConjuntoResource, type ConjuntoRow } from '../lib/conjunto-resources';
import { ConjuntoDialog } from './conjunto-controls';

type PlanNode = {
  resource: ConjuntoResource;
  row: ConjuntoRow;
  parent?: PlanNode;
  children: PlanNode[];
};
type PlanData = Partial<Record<ConjuntoResource, ConjuntoRow[]>>;

const icons: Record<ConjuntoResource, string> = {
  conjuntos: 'pi-map', etapas: 'pi-flag', manzanas: 'pi-th-large',
  bloques: 'pi-building', pisos: 'pi-bars', unidades: 'pi-home',
};

function label({ resource, row }: PlanNode) {
  return resource === 'pisos' ? 'Nivel ' + (row.numeroNivel ?? row.codigo ?? '—')
    : row.nombre || row.codigo || 'Sin nombre';
}

function kind({ resource, row }: PlanNode) {
  if (resource === 'bloques') return row.tipoBloque === 'TORRE' ? 'Torre' : 'Bloque';
  if (resource === 'unidades') {
    const field = conjuntoForms.unidades.fields.find(field => field.key === 'tipoUnidad');
    return field ? fieldValue(row, field) : 'Unidad';
  }
  return { conjuntos: 'Conjunto', etapas: 'Etapa', manzanas: 'Manzana', pisos: 'Piso o nivel' }[resource];
}

function makePlan(conjunto: ConjuntoRow, data: PlanData) {
  const root: PlanNode = { resource: 'conjuntos', row: conjunto, children: [] };
  const nodes = new Map([[conjunto.id, root]]);
  function add(resource: ConjuntoResource, row: ConjuntoRow, parent: PlanNode) {
    const node = { resource, row, parent, children: [] };
    parent.children.push(node);
    nodes.set(row.id, node);
  }
  const get = (id?: string | null) => id ? nodes.get(id) : undefined;

  for (const row of data.etapas ?? []) {
    if (row.conjuntoId === conjunto.id) add('etapas', row, root);
  }
  for (const row of data.manzanas ?? []) {
    if (row.conjuntoId === conjunto.id) add('manzanas', row, get(row.etapaId) ?? root);
  }
  for (const row of data.bloques ?? []) {
    if (row.conjuntoId === conjunto.id) add('bloques', row, get(row.manzanaId) ?? get(row.etapaId) ?? root);
  }
  for (const row of data.pisos ?? []) {
    const building = get(row.bloqueId);
    if (building) add('pisos', row, building);
  }
  for (const row of data.unidades ?? []) {
    if (row.conjuntoId === conjunto.id) {
      add('unidades', row, get(row.pisoId) ?? get(row.bloqueId) ?? get(row.manzanaId) ?? get(row.etapaId) ?? root);
    }
  }
  for (const { children } of nodes.values()) {
    children.sort((a, b) => {
      if (a.resource === 'pisos' && b.resource === 'pisos') {
        return (a.row.numeroNivel ?? 0) - (b.row.numeroNivel ?? 0);
      }
      if (a.resource === 'pisos' || b.resource === 'pisos') return a.resource === 'pisos' ? -1 : 1;
      return conjuntoCollator.compare(a.row.codigo || label(a), b.row.codigo || label(b));
    });
  }
  return { root, nodes };
}

function PlanParcel({ node, selected, onSelect }: {
  node: PlanNode; selected: string; onSelect: (id: string) => void;
}) {
  const area = node.resource === 'etapas' || node.resource === 'manzanas';
  return <div className={'plan-parcel plan-' + node.resource}>
    <Button type="button" className="plan-parcel-button" data-inactive={node.row.estado === 'INACTIVO' || undefined}
      aria-haspopup="dialog" aria-pressed={node.row.id === selected}
      onClick={() => onSelect(node.row.id)}>
      <i className={'pi ' + icons[node.resource]} aria-hidden="true" />
      <span><small>{kind(node)}{node.row.estado === 'INACTIVO' ? ' · Inactivo' : ''}</small><strong>{label(node)}</strong></span>
    </Button>
    {area && (node.children.length
      ? <div className="plan-grid">{node.children.map(child =>
        <PlanParcel key={child.row.id} node={child} selected={selected} onSelect={onSelect} />)}</div>
      : <p className="plan-empty">Sin registros en esta zona.</p>)}
  </div>;
}

export function ConjuntoPlan({ conjunto, data }: { conjunto: ConjuntoRow; data: PlanData }) {
  const { root, nodes } = useMemo(() => makePlan(conjunto, data), [conjunto, data]);
  const [selected, setSelected] = useState('');
  const active = nodes.get(selected);
  const path: PlanNode[] = [];
  for (let item: PlanNode | undefined = active; item; item = item.parent) path.unshift(item);
  const fields = active ? conjuntoForms[active.resource].fields.filter(field =>
    field.key !== 'nombre' && active.row[field.key] != null && active.row[field.key] !== '') : [];
  return <div className="conjunto-plan">
    <section className="plan-map" aria-label="Plano esquemático del conjunto">
      <header className="plan-map-header">
        <Button type="button" className="plan-parcel-button" data-inactive={root.row.estado === 'INACTIVO' || undefined}
          aria-haspopup="dialog" aria-pressed={active === root}
          onClick={() => setSelected(root.row.id)}><i className="pi pi-map" aria-hidden="true" />
          <span><strong>{label(root)}</strong><small>Plano esquemático · sin escala{root.row.estado === 'INACTIVO' ? ' · Inactivo' : ''}</small></span>
        </Button>
      </header>
      {root.children.length ? <div className="plan-grid">{root.children.map(child =>
        <PlanParcel key={child.row.id} node={child} selected={selected} onSelect={setSelected} />)}</div>
        : <p className="plan-empty">El conjunto todavía no tiene registros para mostrar.</p>}
    </section>
    <ConjuntoDialog open={!!active} title={active ? label(active) : 'Detalle del plano'} onClose={() => setSelected('')}>
      {active && <Dialog.Content className="plan-details">
      <nav className="plan-path" aria-label="Ubicación del registro">
        {path.map(item => <Button key={item.row.id} type="button" className="button"
          aria-current={item === active ? 'location' : undefined} onClick={() => setSelected(item.row.id)}>
          <i className={'pi ' + icons[item.resource]} aria-hidden="true" />{label(item)}
        </Button>)}
      </nav>
      <dl className="profile-details profile-columns">
        {fields.map(field => <div key={field.key}><dt>{field.label}</dt><dd>{fieldValue(active.row, field)}</dd></div>)}
      </dl>
      {active.children.length > 0 && <div className="plan-children">
        {active.children.map(child => <Button key={child.row.id} type="button" className="button plan-child"
          data-inactive={child.row.estado === 'INACTIVO' || undefined}
          onClick={() => setSelected(child.row.id)}>
          <i className={'pi ' + icons[child.resource]} aria-hidden="true" />
          <span><strong>{label(child)}</strong><small>{kind(child)}{child.row.estado === 'INACTIVO' ? ' · Inactivo' : ''}</small></span>
          <i className="pi pi-angle-right" aria-hidden="true" />
        </Button>)}
      </div>}
      </Dialog.Content>}
      <Dialog.Footer className="actions">
        <Button type="button" className="button session-button" onClick={() => setSelected('')}>
          <i className="pi pi-times" aria-hidden="true" />Cerrar
        </Button>
      </Dialog.Footer>
    </ConjuntoDialog>
  </div>;
}
