'use client';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useState } from 'react';
import styles from './Finance.module.css';
export type FinanceColumn = { field: string; header: string; body?: (r: any) => React.ReactNode; sortable?: boolean };
export function FinanceTable({ rows, columns, empty = 'No hay registros.' }: { rows: any[]; columns: FinanceColumn[]; empty?: string }) {
    const [search, setSearch] = useState('');
    return (
        <DataTable
            value={rows}
            paginator
            rows={10}
            rowsPerPageOptions={[10, 25, 50]}
            stripedRows
            size="small"
            scrollable
            emptyMessage={empty}
            globalFilter={search}
            globalFilterFields={columns.filter((c) => c.field !== 'id').map((c) => c.field)}
            header={
                <div className={styles.tableToolbar}>
                    <input className="p-inputtext p-component" type="search" aria-label="Buscar registros" placeholder="Buscar registros..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
            }
        >
            {columns.map((c) => (
                <Column key={c.field + ':' + c.header} field={c.field} header={c.header} body={c.body} sortable={c.sortable ?? !c.body} />
            ))}
        </DataTable>
    );
}
