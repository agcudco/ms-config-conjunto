'use client';

import axios from 'axios';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { PrimeReactProvider } from '@primereact/core';
import { DataTable } from 'primereact/datatable';
import { Dialog, type DialogRootChangeEvent } from 'primereact/dialog';
import { toast } from 'primereact/toaster';
import { Notifications } from './notifications';
import { RegistrationCredentials } from './registration-credentials';
import { UserDetailAvatar } from './user-detail-avatar';
import { resources, type Resource, type Option } from '../lib/admin-resources';
import { TableFilters, TablePagination, useTableControls } from './table-controls';

type Row = { id: string; displayName: string; estado?: boolean; values: Record<string, unknown> };
type Operation = { type: 'create' } | { type: 'edit' | 'deactivate' | 'view'; row: Row };

const userColumns = [
  { key: 'nombres', label: 'Nombres' },
  { key: 'apellidos', label: 'Apellidos' },
  { key: 'email', label: 'Correo' },
  { key: 'username', label: 'Usuario' },
];

function searchText(row: Row) {
  return [row.displayName, row.estado == null ? '' : row.estado ? 'Activo' : 'Inactivo',
    ...Object.values(row.values)].filter(value => typeof value === 'string' || typeof value === 'number').join(' ');
}

function displayValue(value: unknown, date = false) {
  if (typeof value !== 'string' || value.trim() === '') return '—';
  return date ? value.slice(0, 10) : value;
}

export function CrudTable({ resource, rows, parent, options = [] }: {
  resource: Resource; rows: Row[]; parent?: string; options?: Option[];
}) {
  const { name, fields, assignment } = resources[resource];
  const table = useTableControls(rows, searchText);
  const isUsers = resource === 'usuarios';
  const router = useRouter();
  const [operation, setOperation] = useState<Operation | null>(null);
  const [busy, setBusy] = useState(false);
  const [registrationNames, setRegistrationNames] = useState({ nombres: '', apellidos: '' });
  const userGrid = isUsers && operation != null && operation.type !== 'deactivate';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!operation || operation.type === 'view' || busy) return;
    const fields = new FormData(event.currentTarget);
    const values: Record<string, unknown> = { parent };
    if (!assignment) values.estado = operation.type === 'deactivate' ? false : fields.has('estado');
    if (operation.type !== 'deactivate') {
      for (const field of resources[resource].fields) {
        const input = fields.get(field.key);
        if (typeof input !== 'string' || (field.key === 'roleId' && !input)) continue;
        values[field.key] = field.type === 'number' ? Number(input)
          : field.nullable && !input.trim() ? null : input.trim();
      }
    }
    if (operation.type !== 'create') values.id = operation.row.id;
    setBusy(true);
    try {
      const url = `/api/admin/${resource}`;
      let generatedUsername: string | undefined;
      if (operation.type === 'create') {
        const response = await axios.post<{ username?: string }>(url, values);
        if (isUsers) generatedUsername = response.data.username;
      }
      else if (assignment) await axios.delete(url, { data: values });
      else await axios.patch(url, values);
      toast.success({ title: assignment
        ? operation.type === 'create' ? 'Asignación creada' : 'Asignación retirada'
        : { create: 'Registro creado', edit: 'Registro actualizado', deactivate: 'Registro desactivado' }[operation.type],
        description: generatedUsername ? `Usuario generado: ${generatedUsername}` : undefined });
      setOperation(null);
      router.refresh();
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      toast.error({
        title: 'No se pudo completar la operación',
        description: Array.isArray(message) ? message.join(' ') : message ?? 'Inténtalo de nuevo.',
      });
    } finally {
      setBusy(false);
    }
  }

  const row = operation && operation.type !== 'create' ? operation.row : undefined;
  const addLabel = assignment ? `Asignar ${name}` : `Nuevo ${name}`;
  const removeLabel = assignment ? 'Retirar asignación' : `Desactivar ${name}`;
  const title = operation ? {
    create: addLabel, edit: `Editar ${name}`, deactivate: removeLabel, view: 'Información del usuario',
  }[operation.type] : '';
  const available = options.filter(option => assignment ? !rows.some(item => item.id === option.value) : option.value !== row?.id);

  return (
    <PrimeReactProvider>
      <div className="roles-table-toolbar">
        <TableFilters table={table} />
        <button type="button" className="button primary icon-button" title={addLabel} aria-label={addLabel}
          onClick={() => {
            if (isUsers) setRegistrationNames({ nombres: '', apellidos: '' });
            setOperation({ type: 'create' });
          }}>
          <i className="pi pi-plus" aria-hidden="true" />
        </button>
      </div>
      <DataTable.Root data={table.rows} dataKey="id">
        <DataTable.TableContainer className="crud-table-scroll">
        <DataTable.Table className="admin-records" aria-label={`Listado de ${resource}`}>
          <DataTable.THead>
            <DataTable.THeadRow>
              {isUsers ? userColumns.map(column => (
                <DataTable.THeadCell key={column.key} scope="col">{column.label}</DataTable.THeadCell>
              )) : <DataTable.THeadCell scope="col">Nombre</DataTable.THeadCell>}
              <DataTable.THeadCell scope="col">Estado</DataTable.THeadCell>
              <DataTable.THeadCell scope="col" className="table-actions">Acciones</DataTable.THeadCell>
            </DataTable.THeadRow>
          </DataTable.THead>
          <DataTable.TBody>
            {table.rows.length ? ({ item }: { item: Row }) => (
              <DataTable.Row>
                {isUsers ? userColumns.map(column => (
                  <DataTable.Cell key={column.key}>{displayValue(item.values[column.key])}</DataTable.Cell>
                )) : <DataTable.Cell>{item.displayName}</DataTable.Cell>}
                <DataTable.Cell>{item.estado == null ? '—' : item.estado ? 'Activo' : 'Inactivo'}</DataTable.Cell>
                <DataTable.Cell className="table-actions">
                  <div className="role-actions">
                    {isUsers && <button type="button" className="button icon-button" title="Ver información"
                      aria-label={`Ver información de ${item.displayName}`}
                      onClick={() => setOperation({ type: 'view', row: item })}>
                      <i className="pi pi-eye" aria-hidden="true" />
                    </button>}
                    {!assignment && <button type="button" className="button icon-button" title={`Editar ${name}`}
                      aria-label={`Editar ${name} ${item.displayName}`}
                      onClick={() => setOperation({ type: 'edit', row: item })}>
                      <i className="pi pi-pencil" aria-hidden="true" />
                    </button>}
                    <button type="button" className="button icon-button danger-icon" title={removeLabel}
                      aria-label={`${removeLabel} ${item.displayName}`} disabled={!assignment && item.estado === false}
                      onClick={() => setOperation({ type: 'deactivate', row: item })}>
                      <i className={assignment ? 'pi pi-times' : 'pi pi-ban'} aria-hidden="true" />
                    </button>
                  </div>
                </DataTable.Cell>
              </DataTable.Row>
            ) : <tr><td colSpan={isUsers ? userColumns.length + 2 : 3}>No hay registros.</td></tr>}
          </DataTable.TBody>
        </DataTable.Table>
        </DataTable.TableContainer>
      </DataTable.Root>
      <TablePagination table={table} />
      <Dialog.Root open={!!operation} onOpenChange={(event: DialogRootChangeEvent) => {
        if (!event.value && !busy) setOperation(null);
      }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="backdrop" />
          <Dialog.Positioner className="dialog-positioner">
            <Dialog.Popup className={userGrid ? 'dialog user-dialog' : 'dialog'}>
              <Dialog.Title as="h2" className="dialog-title">{title}</Dialog.Title>
              {operation?.type === 'view' ? (
                <>
                  <Dialog.Content>
                    <UserDetailAvatar key={operation.row.id} id={operation.row.id}
                      initials={['nombres', 'apellidos'].map(key => String(operation.row.values[key] ?? '').charAt(0)).join('')} />
                    <dl className="profile-details profile-columns">
                      {fields.filter(field => field.key !== 'roleId').map(field => (
                        <div key={field.key}>
                          <dt>{field.label}</dt>
                          <dd>{displayValue(operation.row.values[field.key], field.type === 'date')}</dd>
                        </div>
                      ))}
                      <div><dt>Estado</dt><dd>{operation.row.estado == null ? '—' : operation.row.estado ? 'Activo' : 'Inactivo'}</dd></div>
                    </dl>
                  </Dialog.Content>
                  <Dialog.Footer className="actions">
                    <button type="button" className="button session-button" onClick={() => setOperation(null)}>
                      <i className="pi pi-times" aria-hidden="true" />Cerrar
                    </button>
                  </Dialog.Footer>
                </>
              ) : operation && (
                <form onSubmit={submit} key={`${operation.type}-${row?.id ?? 'new'}`} onChange={event => {
                  if (!isUsers || operation.type !== 'create') return;
                  const target = event.target;
                  if (target instanceof HTMLInputElement && (target.name === 'nombres' || target.name === 'apellidos')) {
                    const { name, value } = target;
                    setRegistrationNames(previous => ({ ...previous, [name]: value }));
                  }
                }}>
                  <Dialog.Content>
                    {operation.type === 'deactivate' ? <p>{assignment ? '¿Quieres retirar la asignación de' : `¿Quieres desactivar este ${name}:`} <strong>{operation.row.displayName}</strong>?</p> : (
                      <div className={userGrid ? 'role-form profile-columns' : 'role-form'}>
                        {fields.filter(field => operation.type === 'create' ? !field.editOnly : !field.createOnly).map(field => {
                          const value = String(row?.values[field.key] ?? (field.type === 'number' ? 0 : ''));
                          return <label key={field.key} className="crud-field">{field.label}
                            {field.type === 'select' ? (
                              <select name={field.key} required={field.required} disabled={busy} defaultValue={value}>
                                <option value="">{assignment ? 'Seleccionar' : field.key === 'roleId' ? 'Sin rol inicial' : 'Sin menú padre'}</option>
                                {available.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                              </select>
                            ) : (
                              <input name={field.key} type={field.type ?? 'text'} required={field.required} disabled={busy}
                                defaultValue={field.type === 'date' ? value.slice(0, 10) : value}
                                min={field.type === 'number' ? field.min : undefined} max={field.type === 'number' ? field.max : undefined}
                                minLength={field.type === 'number' ? undefined : field.min} maxLength={field.type === 'number' ? undefined : field.max}
                                pattern={field.pattern} />
                            )}
                          </label>;
                        })}
                        {isUsers && operation.type === 'create' && <RegistrationCredentials {...registrationNames} />}
                        {!assignment && <label><input name="estado" type="checkbox" defaultChecked={row?.estado ?? true} disabled={busy} /> Activo</label>}
                      </div>
                    )}
                  </Dialog.Content>
                  <Dialog.Footer className="actions">
                    <button type="button" className="button session-button" disabled={busy} onClick={() => setOperation(null)}>
                      <i className="pi pi-times" aria-hidden="true" />Cancelar
                    </button>
                    <button type="submit" className="button primary session-button" disabled={busy}>
                      <i className={operation.type === 'deactivate' ? 'pi pi-ban' : 'pi pi-save'} aria-hidden="true" />
                      {busy ? 'Guardando…' : operation.type === 'deactivate' ? assignment ? 'Retirar' : 'Desactivar' : 'Guardar'}
                    </button>
                  </Dialog.Footer>
                </form>
              )}
            </Dialog.Popup>
          </Dialog.Positioner>
        </Dialog.Portal>
      </Dialog.Root>
      <Notifications />
    </PrimeReactProvider>
  );
}
