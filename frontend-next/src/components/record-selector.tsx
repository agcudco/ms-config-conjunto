'use client';

import { PrimeReactProvider } from '@primereact/core';
import { TableFilters, TablePagination, useTableControls } from './table-controls';
import { PanelLink } from './panel-link';

type Row = { id: string; name: string; estado?: boolean };

function searchText(row: Row) {
  return `${row.name} ${row.estado ? 'Activo' : 'Inactivo'}`;
}

export function RecordSelector({ rows, section }: { rows: Row[]; section: string }) {
  const table = useTableControls(rows, searchText);
  return <PrimeReactProvider>
    <TableFilters table={table} />
    <div className="crud-table-scroll">
      <table className="admin-records">
        <thead><tr><th scope="col">Nombre</th><th scope="col">Estado</th></tr></thead>
        <tbody>
          {table.rows.map(row => (
            <tr key={row.id}>
              <td><PanelLink location={{ role: 'ADMIN', section, id: row.id }}>
                <i className="pi pi-arrow-right" aria-hidden="true" /> {row.name}
              </PanelLink></td>
              <td>{row.estado == null ? '—' : row.estado ? 'Activo' : 'Inactivo'}</td>
            </tr>
          ))}
          {!table.rows.length && <tr><td colSpan={2}>No hay registros.</td></tr>}
        </tbody>
      </table>
    </div>
    <TablePagination table={table} />
  </PrimeReactProvider>;
}
