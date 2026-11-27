'use client';

import { useMemo, useState } from 'react';
import { Paginator, type PaginatorRootChangeEvent, type PaginatorRootInstance } from 'primereact/paginator';

const sizes = Array.from({ length: 20 }, (_, index) => (index + 1) * 5);
const normalize = (value: string) => value.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '');

export function useTableControls<T>(rows: T[], searchText: (row: T) => string) {
  const [query, setQuery] = useState('');
  const [size, setSize] = useState(5);
  const [requestedPage, setPage] = useState(1);
  const filtered = useMemo(() => {
    const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
    if (!terms.length) return rows;
    return rows.filter(row => {
      const searchable = normalize(searchText(row));
      return terms.every(term => searchable.includes(term));
    });
  }, [query, rows, searchText]);
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const page = Math.min(requestedPage, pages);
  const offset = (page - 1) * size;

  return {
    rows: filtered.slice(offset, offset + size),
    query, size, page, total: filtered.length, offset,
    setQuery(value: string) { setQuery(value); setPage(1); },
    setSize(value: number) { setSize(value); setPage(1); },
    setPage,
  };
}

type Controls = Omit<ReturnType<typeof useTableControls<unknown>>, 'rows'>;

export function TableFilters({ table }: { table: Controls }) {
  return <div className="table-filters">
    <label className="table-search">
      <span>Buscar</span>
      <input type="search" placeholder="Buscar en la tabla" value={table.query}
        onChange={event => table.setQuery(event.target.value)} />
    </label>
  </div>;
}

export function TablePagination({ table, renderSize }: {
  table: Controls; renderSize?: (sizes: number[]) => React.ReactNode;
}) {
  return <Paginator.Root className="table-pagination" aria-label="Paginación de la tabla"
    page={table.page} total={table.total} itemsPerPage={table.size} siblings={2}
    onPageChange={(event: PaginatorRootChangeEvent) => table.setPage(event.value)}>
    {({ pages }: PaginatorRootInstance) => <>
      <span className="table-page-status" aria-live="polite">{table.total ? `${table.offset + 1}–${Math.min(table.offset + table.size, table.total)} de ${table.total}` : '0 registros'}</span>
      <Paginator.First className="table-page-button" aria-label="Primera página"><i className="pi pi-angle-double-left" aria-hidden="true" /></Paginator.First>
      <Paginator.Prev className="table-page-button" aria-label="Página anterior"><i className="pi pi-angle-left" aria-hidden="true" /></Paginator.Prev>
      <Paginator.Pages className="table-page-numbers">
        {pages.map((item, index) => item.type === 'page' ? (
          <Paginator.Page key={item.value} value={item.value} className="table-page-button" aria-label={`Página ${item.value}`} />
        ) : <Paginator.Ellipsis key={`ellipsis-${index}`}>…</Paginator.Ellipsis>)}
      </Paginator.Pages>
      <Paginator.Next className="table-page-button" aria-label="Página siguiente"><i className="pi pi-angle-right" aria-hidden="true" /></Paginator.Next>
      <Paginator.Last className="table-page-button" aria-label="Última página"><i className="pi pi-angle-double-right" aria-hidden="true" /></Paginator.Last>
      {renderSize ? renderSize(sizes) : <div className="table-size">
        <select aria-label="Registros por página" value={table.size} onChange={event => table.setSize(Number(event.target.value))}>
          {sizes.map(size => <option key={size} value={size}>{size}</option>)}
        </select>
        <i className="pi pi-angle-down" aria-hidden="true" />
      </div>}
    </>}
  </Paginator.Root>;
}
