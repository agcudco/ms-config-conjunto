'use client';

import { useState, type ChangeEvent } from 'react';
import { DataTable } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import { conjuntoForms, fieldValue } from '../lib/conjunto-fields';
import type { ConjuntoResource, ConjuntoRow } from '../lib/conjunto-resources';
import { ConjuntoIcon, ConjuntoSelect } from './conjunto-controls';
import { TablePagination, useTableControls } from './table-controls';

import { ConjuntoRecordDialog, type Fields, type Operation, type SaveConjunto } from './conjunto-record-dialog';

function searchRow(row: ConjuntoRow) {
  return Object.entries(row).filter(([key]) => !/id$|At$|^version$/i.test(key)).map(([, value]) => value).join(' ');
}

export function ConjuntoTable({ resource, rows, context = {}, title, onSave, inactive = false, etapaCodigo }: {
  resource: ConjuntoResource; rows: ConjuntoRow[]; context?: Fields; title?: string;
  onSave?: SaveConjunto; inactive?: boolean; etapaCodigo?: string;
}) {
  const definition = conjuntoForms[resource];
  const table = useTableControls(rows, searchRow);
  const [operation, setOperation] = useState<Operation>();
  const fields = definition.fields;
  const columns = definition.columns.map(key => fields.find(field => field.key === key)!).concat(
    fields.filter(field => field.key === 'estado'));
  const open = setOperation;

  const heading = title ?? definition.title;

  return <section className="conjunto-table">
    <h3>{heading}</h3>
    <div className="roles-table-toolbar">
      <label className="table-search">Buscar
        <InputText type="search" placeholder="Buscar en la tabla" value={table.query}
          onChange={(event: ChangeEvent<HTMLInputElement>) => table.setQuery(event.target.value)} />
      </label>
      {onSave && !inactive && resource !== 'conjuntos' && <ConjuntoIcon label={'Nuevo registro en ' + heading} icon="pi-plus"
        onClick={() => open({ type: 'create' })} />}
    </div>
    <DataTable.Root data={table.rows} dataKey="id">
      <DataTable.TableContainer className="crud-table-scroll">
        <DataTable.Table className="admin-records" aria-label={heading}>
          <DataTable.THead><DataTable.THeadRow>
            {columns.map(field => <DataTable.THeadCell key={field.key} scope="col">{field.label}</DataTable.THeadCell>)}
            <DataTable.THeadCell scope="col" className="table-actions">Acciones</DataTable.THeadCell>
          </DataTable.THeadRow></DataTable.THead>
          <DataTable.TBody>
            {table.rows.length ? ({ item }: { item: ConjuntoRow }) => <DataTable.Row>
              {columns.map(field => <DataTable.Cell key={field.key}>{fieldValue(item, field)}</DataTable.Cell>)}
              <DataTable.Cell className="table-actions"><div className="role-actions">
                <ConjuntoIcon label={'Ver información de ' + (item.codigo ?? item.numeroNivel)} icon="pi-eye"
                  onClick={() => open({ type: 'view', row: item })} />
                {onSave && inactive && <ConjuntoIcon label={'Habilitar ' + item.codigo} icon="pi-check"
                  onClick={() => open({ type: 'activate', row: item })} />}
                {onSave && !inactive && <><ConjuntoIcon label={'Editar ' + (item.codigo ?? item.numeroNivel)} icon="pi-pencil"
                  onClick={() => open({ type: 'edit', row: item })} />
                <ConjuntoIcon label={'Desactivar ' + (item.codigo ?? item.numeroNivel)} icon="pi-ban" danger
                  disabled={item.estado === 'INACTIVO'} onClick={() => open({ type: 'deactivate', row: item })} /></>}
              </div></DataTable.Cell>
            </DataTable.Row> : <DataTable.Row><DataTable.Cell colSpan={columns.length + 1}>No hay registros.</DataTable.Cell></DataTable.Row>}
          </DataTable.TBody>
        </DataTable.Table>
      </DataTable.TableContainer>
    </DataTable.Root>
    <TablePagination table={table} renderSize={sizes => <ConjuntoSelect label="Registros por página" compact
      options={sizes.map(size => ({ value: String(size), label: String(size) }))} value={String(table.size)}
      onChange={value => table.setSize(Number(value))} />} />
    {operation && <ConjuntoRecordDialog resource={resource} context={context} operation={operation}
      etapaCodigo={etapaCodigo} onSave={onSave} onClose={() => setOperation(undefined)} />}
  </section>;
}
