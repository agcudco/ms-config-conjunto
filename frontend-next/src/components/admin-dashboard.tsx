'use client';

import { PrimeReactProvider } from '@primereact/core';
import { DataTable } from 'primereact/datatable';

interface UsuarioReciente {
  id: string;
  nombres: string;
  apellidos: string;
  username: string;
  estado: boolean;
}

export interface DashboardData {
  total: number;
  activos: number;
  inactivos: number;
  recientes: UsuarioReciente[];
}

const formatDate = new Intl.DateTimeFormat('es-EC', {
  dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Guayaquil',
});

export function AdminDashboard({ name, lastLogin, data }: {
  name: string; lastLogin?: string | null; data: DashboardData;
}) {
  const accessDate = lastLogin ? new Date(lastLogin) : null;
  const cards = [
    { label: 'Usuarios registrados', value: data.total, icon: 'pi-users' },
    { label: 'Usuarios activos', value: data.activos, icon: 'pi-user-plus' },
    { label: 'Usuarios inactivos', value: data.inactivos, icon: 'pi-user-minus' },
  ];
  return <PrimeReactProvider>
    <section className="admin-dashboard">
      <header className="protected-card dashboard-welcome">
        <h2>Te damos la bienvenida, {name}</h2>
        <p><i className="pi pi-clock" aria-hidden="true" /> Último inicio de sesión:{' '}
          {accessDate && Number.isFinite(accessDate.getTime())
            ? <time dateTime={accessDate.toISOString()}>{formatDate.format(accessDate)}</time>
            : 'Sin registro'}</p>
      </header>
      <dl className="dashboard-stats">
        {cards.map(({ label, value, icon }) => <div className="protected-card dashboard-stat" key={label}>
          <i className={'pi ' + icon} aria-hidden="true" />
          <dt>{label}</dt><dd>{value.toLocaleString('es-EC')}</dd>
        </div>)}
      </dl>
      <section className="protected-card">
        <h2>Usuarios registrados recientemente</h2>
        <DataTable.Root data={data.recientes} dataKey="id">
          <DataTable.TableContainer className="crud-table-scroll">
            <DataTable.Table className="admin-records" aria-label="Usuarios registrados recientemente">
              <DataTable.THead><DataTable.THeadRow>
                <DataTable.THeadCell scope="col">Nombre</DataTable.THeadCell>
                <DataTable.THeadCell scope="col">Usuario</DataTable.THeadCell>
                <DataTable.THeadCell scope="col">Estado</DataTable.THeadCell>
              </DataTable.THeadRow></DataTable.THead>
              <DataTable.TBody>
                {data.recientes.length ? ({ item }: { item: UsuarioReciente }) => <DataTable.Row>
                  <DataTable.Cell>{item.nombres} {item.apellidos}</DataTable.Cell>
                  <DataTable.Cell>{item.username}</DataTable.Cell>
                  <DataTable.Cell>{item.estado ? 'Activo' : 'Inactivo'}</DataTable.Cell>
                </DataTable.Row> : <tr><td colSpan={3}>Todavía no hay usuarios registrados.</td></tr>}
              </DataTable.TBody>
            </DataTable.Table>
          </DataTable.TableContainer>
        </DataTable.Root>
      </section>
    </section>
  </PrimeReactProvider>;
}
