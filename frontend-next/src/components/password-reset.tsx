'use client';

import axios from 'axios';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { PrimeReactProvider } from '@primereact/core';
import { AutoComplete, type AutoCompleteInputValueChangeEvent, type AutoCompleteValueChangeEvent } from 'primereact/autocomplete';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Dialog, type DialogRootChangeEvent } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { toast } from 'primereact/toaster';
import { Notifications } from './notifications';
import { TablePagination, useTableControls } from './table-controls';

type Account = { id: string; name: string; username: string; email: string };
type Selection = { account: Account; step: 'password' | 'confirm' };

function identifiers(account: Account) {
  return [account.username, account.email];
}

function searchText(account: Account) {
  return identifiers(account).join(' ');
}

export function PasswordReset({ accounts }: { accounts: Account[] }) {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const normalized = query.trim().toLowerCase();
  const suggestions = normalized
    ? accounts.flatMap(identifiers).filter(value => value.toLowerCase().includes(normalized)).slice(0, 8)
    : [];
  const table = useTableControls(accounts, searchText);
  const confirming = selection?.step === 'confirm';

  function close() {
    setSelection(null);
    setPassword('');
    setConfirmation('');
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!normalized) return;
    table.setQuery(normalized);
    setSearched(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selection || busy) return;
    if (password !== confirmation) {
      toast.error({ title: 'Las contraseñas no coinciden' });
      return;
    }
    if (!confirming) {
      setSelection({ ...selection, step: 'confirm' });
      return;
    }

    setBusy(true);
    try {
      await axios.patch('/api/reset-password', { id: selection.account.id, password, confirmPassword: confirmation });
      close();
      toast.success({ title: 'Contraseña restablecida' });
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      toast.error({ title: 'No se pudo restablecer la contraseña',
        description: Array.isArray(message) ? message.join(' ') : message ?? 'Inténtalo de nuevo.' });
    } finally {
      setBusy(false);
    }
  }

  return <PrimeReactProvider>
    <form className="table-filters" onSubmit={search}>
      <AutoComplete.Root inputValue={query} options={suggestions} minLength={1}
        onInputValueChange={(event: AutoCompleteInputValueChangeEvent) => setQuery(event.query)}
        onValueChange={(event: AutoCompleteValueChangeEvent) => setQuery(event.value)}>
        <label className="table-search">
          <span>Usuario o correo electrónico</span>
          <AutoComplete.Input placeholder="Escribe un usuario o correo" required maxLength={150} />
        </label>
        {suggestions.length > 0 && <AutoComplete.Portal>
          <AutoComplete.Positioner className="password-suggestions-positioner" sideOffset={4}>
            <AutoComplete.Popup className="password-suggestions">
              <AutoComplete.List>
                {suggestions.map((item, index) => <AutoComplete.Option key={item} index={index}>{item}</AutoComplete.Option>)}
              </AutoComplete.List>
            </AutoComplete.Popup>
          </AutoComplete.Positioner>
        </AutoComplete.Portal>}
      </AutoComplete.Root>
      <Button type="submit" className="button primary session-button" disabled={!normalized}>
        <i className="pi pi-search" aria-hidden="true" />Buscar
      </Button>
    </form>

    {searched && <>
      <DataTable.Root data={table.rows} dataKey="id">
        <DataTable.TableContainer className="crud-table-scroll">
          <DataTable.Table className="admin-records" aria-label="Usuarios que coinciden con la búsqueda">
            <DataTable.THead><DataTable.THeadRow>
              {['Usuario', 'Correo', 'Nombre', 'Acciones'].map(label =>
                <DataTable.THeadCell scope="col" key={label} className={label === 'Acciones' ? 'table-actions' : undefined}>{label}</DataTable.THeadCell>)}
            </DataTable.THeadRow></DataTable.THead>
            <DataTable.TBody>
              {table.rows.length ? ({ item }: { item: Account }) => <DataTable.Row>
                <DataTable.Cell>{item.username}</DataTable.Cell>
                <DataTable.Cell>{item.email}</DataTable.Cell>
                <DataTable.Cell>{item.name}</DataTable.Cell>
                <DataTable.Cell className="table-actions"><Button type="button" className="button icon-button" title="Restablecer contraseña"
                  aria-label={`Restablecer contraseña de ${item.username}`}
                  onClick={() => setSelection({ account: item, step: 'password' })}>
                  <i className="pi pi-key" aria-hidden="true" />
                </Button></DataTable.Cell>
              </DataTable.Row> : <tr><td colSpan={4}>No se encontraron usuarios.</td></tr>}
            </DataTable.TBody>
          </DataTable.Table>
        </DataTable.TableContainer>
      </DataTable.Root>
      <TablePagination table={table} />
    </>}

    <Dialog.Root open={!!selection} onOpenChange={(event: DialogRootChangeEvent) => {
      if (!event.value && !busy) close();
    }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="backdrop" />
        <Dialog.Positioner className="dialog-positioner">
          <Dialog.Popup className="dialog">
            <Dialog.Title as="h2" className="dialog-title">
              {confirming ? 'Confirmar restablecimiento' : 'Nueva contraseña'}
            </Dialog.Title>
            {selection && <form onSubmit={save}>
              <Dialog.Content>
                {confirming ? <p>¿Quieres restablecer la contraseña de <strong>{selection.account.username}</strong>?
                  Sus sesiones actuales se cerrarán.</p> : <div className="role-form">
                  <p>{selection.account.username} · {selection.account.email}</p>
                  <label className="crud-field">Nueva contraseña
                    <InputText type="password" autoComplete="new-password" required minLength={12} maxLength={128}
                      value={password} onChange={(event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value)} />
                  </label>
                  <label className="crud-field">Repite la nueva contraseña
                    <InputText type="password" autoComplete="new-password" required minLength={12} maxLength={128}
                      value={confirmation} onChange={(event: ChangeEvent<HTMLInputElement>) => setConfirmation(event.target.value)} />
                  </label>
                </div>}
              </Dialog.Content>
              <Dialog.Footer className="actions">
                <Button type="button" className="button session-button" disabled={busy} onClick={() => {
                  if (confirming) setSelection({ ...selection, step: 'password' });
                  else close();
                }}>
                  <i className={confirming ? 'pi pi-arrow-left' : 'pi pi-times'} aria-hidden="true" />
                  {confirming ? 'Volver' : 'Cancelar'}
                </Button>
                <Button type="submit" className="button primary session-button" disabled={busy}>
                  <i className={confirming ? 'pi pi-key' : 'pi pi-arrow-right'} aria-hidden="true" />
                  {busy ? 'Guardando…' : confirming ? 'Restablecer contraseña' : 'Continuar'}
                </Button>
              </Dialog.Footer>
            </form>}
          </Dialog.Popup>
        </Dialog.Positioner>
      </Dialog.Portal>
    </Dialog.Root>
    <Notifications />
  </PrimeReactProvider>;
}
