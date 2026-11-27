'use client';

import { useMemo, useState, type ChangeEvent } from 'react';
import { Column, TreeTable, type TreeNode, type TreeTableExpandedKeysType } from 'primereact-treetable';
import { InputText } from 'primereact/inputtext';
import { conjuntoForms, fieldValue } from '../lib/conjunto-fields';
import type { ConjuntoRow } from '../lib/conjunto-resources';
import { ConjuntoIcon, ConjuntoSelect } from './conjunto-controls';
import { ConjuntoRecordDialog, type Fields, type Operation, type SaveConjunto } from './conjunto-record-dialog';
import { TablePagination, useTableControls } from './table-controls';

type Resource = 'bloques' | 'pisos' | 'unidades';
type Target = { resource: Resource; context: Fields };
type Node = TreeNode & {
  key: string;
  data: Target & { row: ConjuntoRow; label: string; type: string; status: string };
  children: Node[];
};

function node(resource: Resource, row: ConjuntoRow, context: Fields, children: Node[] = []): Node {
  const fields = conjuntoForms[resource].fields;
  const typeField = fields.find(field => ['tipoBloque', 'tipoUnidad'].includes(field.key));
  return {
    key: resource + ':' + row.id,
    data: { resource, context, row, type: typeField ? fieldValue(row, typeField) : 'Piso o nivel',
      label: resource === 'pisos' ? 'Nivel ' + row.numeroNivel + (row.codigo ? ' · ' + row.codigo : '')
        : [row.codigo, row.nombre].filter(Boolean).join(' · '),
      status: row.estado === 'ACTIVO' ? 'Activo' : 'Inactivo' },
    children,
  };
}

function searchText(item: Node): string {
  return [item.data.label, item.data.type, item.data.status, ...item.children.map(searchText)].join(' ');
}

export function ConjuntoBuildingsTree({ conjuntoId, manzanaId, edificios, pisos, unidades, onSave }: {
  conjuntoId: string; manzanaId: string; edificios: ConjuntoRow[]; pisos: ConjuntoRow[];
  unidades: ConjuntoRow[]; onSave: SaveConjunto;
}) {
  const [expanded, setExpanded] = useState<TreeTableExpandedKeysType>({});
  const [selection, setSelection] = useState<(Target & { operation: Operation })>();
  const buildingContext = useMemo(() => ({ conjuntoId, manzanaId }), [conjuntoId, manzanaId]);
  const roots = useMemo(() => edificios.map(edificio => node('bloques', edificio, buildingContext, [
    ...pisos.filter(piso => piso.bloqueId === edificio.id)
      .sort((a, b) => (a.numeroNivel ?? 0) - (b.numeroNivel ?? 0))
      .map(piso => node('pisos', piso, { bloqueId: edificio.id },
        unidades.filter(unidad => unidad.pisoId === piso.id)
          .map(unidad => node('unidades', unidad, { conjuntoId, pisoId: piso.id })))),
    ...unidades.filter(unidad => unidad.bloqueId === edificio.id && !unidad.pisoId)
      .map(unidad => node('unidades', unidad, { conjuntoId, bloqueId: edificio.id })),
  ])), [conjuntoId, buildingContext, edificios, pisos, unidades]);
  const table = useTableControls(roots, searchText);

  function open(target: Target, operation: Operation) {
    setSelection({ resource: target.resource, context: target.context, operation });
  }

  function actions(item: TreeNode) {
    const data = item.data as Node['data'];
    const { label, row } = data;
    const childTarget: Target = data.resource === 'pisos'
      ? { resource: 'unidades', context: { conjuntoId, pisoId: row.id } }
      : { resource: 'pisos', context: { bloqueId: row.id } };
    return <div className="role-actions">
      {data.resource !== 'unidades' && <ConjuntoIcon
        label={(data.resource === 'pisos' ? 'Nueva unidad en ' : 'Nuevo piso en ') + label}
        icon="pi-plus" onClick={() => open(childTarget, { type: 'create' })} />}
      {data.resource === 'bloques' && <ConjuntoIcon label={'Nueva unidad directa en ' + label}
        icon="pi-home" onClick={() => open({ resource: 'unidades', context: { conjuntoId, bloqueId: row.id } }, { type: 'create' })} />}
      <ConjuntoIcon label={'Ver información de ' + label} icon="pi-eye" onClick={() => open(data, { type: 'view', row })} />
      <ConjuntoIcon label={'Editar ' + label} icon="pi-pencil" onClick={() => open(data, { type: 'edit', row })} />
      <ConjuntoIcon label={'Desactivar ' + label} icon="pi-ban" danger disabled={row.estado === 'INACTIVO'}
        onClick={() => open(data, { type: 'deactivate', row })} />
    </div>;
  }

  return <section className="conjunto-table">
    <div className="roles-table-toolbar">
      <label className="table-search">Buscar
        <InputText type="search" placeholder="Buscar en bloques, pisos o unidades" value={table.query}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            const query = event.target.value;
            table.setQuery(query);
            if (query.trim()) setExpanded(Object.fromEntries(
              roots.flatMap(item => [item, ...item.children]).filter(item => item.children.length)
                .map(item => [item.key, true])));
          }} />
      </label>
      <ConjuntoIcon label="Nuevo bloque o torre" icon="pi-plus"
        onClick={() => open({ resource: 'bloques', context: buildingContext }, { type: 'create' })} />
    </div>
    <TreeTable value={table.rows} unstyled className="crud-table-scroll conjunto-tree" tableClassName="admin-records"
      aria-label="Bloques, torres, pisos y unidades" emptyMessage="No hay registros."
      expandedKeys={expanded} onToggle={event => setExpanded(event.value)}
      togglerTemplate={(item, options) => item.children?.length ? <button type="button"
        className="button icon-button conjunto-tree-toggle" style={options.buttonStyle}
        onClick={options.onClick} aria-expanded={options.expanded}
        aria-label={(options.expanded ? 'Contraer ' : 'Expandir ') + item.data.label}>
        <i className={options.expanded ? 'pi pi-chevron-down' : 'pi pi-chevron-right'} aria-hidden="true" />
      </button> : <span className="conjunto-tree-indent" style={options.buttonStyle} aria-hidden="true" />}>
      <Column field="label" header="Registro" expander />
      <Column field="type" header="Tipo" />
      <Column field="status" header="Estado" />
      <Column header="Acciones" className="table-actions" body={actions} />
    </TreeTable>
    <TablePagination table={table} renderSize={sizes => <ConjuntoSelect label="Edificios por página" compact
      options={sizes.map(size => ({ value: String(size), label: String(size) }))} value={String(table.size)}
      onChange={value => table.setSize(Number(value))} />} />
    {selection && <ConjuntoRecordDialog {...selection} onSave={async (resource, values, id) => {
      const saved = await onSave(resource, values, id);
      if (saved && !id) {
        const floor = pisos.find(piso => piso.id === values.pisoId);
        const buildingId = floor?.bloqueId ?? values.bloqueId;
        setExpanded(previous => ({
          ...previous,
          ...(buildingId ? { ['bloques:' + buildingId]: true } : {}),
          ...(floor ? { ['pisos:' + floor.id]: true } : {}),
        }));
      }
      return saved;
    }} onClose={() => setSelection(undefined)} />}
  </section>;
}
