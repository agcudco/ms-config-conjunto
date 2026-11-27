import axios from 'axios';
import { notFound } from 'next/navigation';
import { getWithSession } from '../lib/session';
import { CrudTable } from './crud-table';
import { RecordSelector } from './record-selector';
import { PanelLink } from './panel-link';
import { PasswordReset } from './password-reset';
import { resources, uuidPattern, type Resource } from '../lib/admin-resources';

type Row = {
  id: string;
  nombres?: string;
  apellidos?: string;
  username?: string;
  email?: string;
  rol?: string;
  nombre?: string;
  codigo?: string;
  estado?: boolean;
  label?: string;
  padreId?: string | null;
  roleId?: string;
  moduloId?: string;
  role?: Row | null;
  modulo?: Row | null;
};

const listings = {
  usuarios: { title: 'Usuarios', path: '/users', name: (row: Row) => `${row.nombres} ${row.apellidos} (@${row.username})` },
  roles: { title: 'Roles', path: '/roles', name: (row: Row) => row.rol },
  modulos: { title: 'Módulos', path: '/modulos', name: (row: Row) => `${row.codigo} · ${row.nombre}` },
};

const relations = {
  'roles-usuario': { title: 'Roles por usuario', source: 'usuarios', path: (id: string) => `/user-roles/user/${id}`,
    name: (row: Row) => row.role?.rol ?? 'Rol no disponible' },
  'modulos-rol': { title: 'Módulos por rol', source: 'roles', path: (id: string) => `/roles/${id}/modulos`,
    name: (row: Row) => row.modulo?.nombre, active: (row: Row) => row.modulo?.estado },
  menus: { title: 'Menús por módulo', source: 'modulos', path: (id: string) => `/modulos/${id}/menus`,
    name: (row: Row, rows: Row[]) => row.padreId
      ? `${rows.find(parent => parent.id === row.padreId)?.label ?? 'Menú padre'} / ${row.label}` : row.label },
} satisfies Record<string, {
  title: string;
  source: keyof typeof listings;
  path: (id: string) => string;
  name: (row: Row, rows: Row[]) => string | undefined;
  active?: (row: Row) => boolean | undefined;
}>;

interface Page {
  data: Row[];
  meta: { totalPages: number };
}

function editableValues(resource: Resource, row: Row) {
  const values: Record<string, unknown> = { ...row };
  return Object.fromEntries(resources[resource].fields
    .map(field => [field.key, values[field.key]]));
}

async function fetchRows(path: string) {
  const rows: Row[] = [];
  for (let page = 1; ; page++) {
    const { data, meta } = await getWithSession<Page>(`${path}?page=${page}&limit=100`);
    for (const row of data) rows.push(row);
    if (page >= meta.totalPages) return rows;
  }
}

export async function AdminSection({ section, id }: { section: string; id?: string }) {
  if (section === 'restablecer-contrasena') {
    const accounts = (await fetchRows('/users')).flatMap(user => user.username && user.email ? [{
      id: user.id, username: user.username, email: user.email,
      name: [user.nombres, user.apellidos].filter(Boolean).join(' '),
    }] : []);
    return <section className="admin-section">
      <h2>Restablecer contraseña</h2>
      <PasswordReset accounts={accounts} />
    </section>;
  }
  const relation = Object.hasOwn(relations, section) ? relations[section as keyof typeof relations] : undefined;
  const listing = relation ? listings[relation.source]
    : Object.hasOwn(listings, section) ? listings[section as keyof typeof listings] : undefined;
  if (!listing) notFound();

  const title = relation?.title ?? listing.title;

  if (relation && id) {
    if (typeof id !== 'string' || !uuidPattern.test(id)) notFound();
    const rows = await getWithSession<Row[]>(relation.path(id)).catch((error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === 404) notFound();
      throw error;
    });
    const resource = section as keyof typeof relations;
    const options = resource === 'menus' ? rows.map(row => ({ value: row.id, label: row.label ?? row.id }))
      : (await fetchRows(resource === 'roles-usuario' ? '/roles' : '/modulos'))
        .map(row => ({ value: row.id, label: row.rol ?? row.nombre ?? row.id }));
    return <section className="admin-section">
      <h2>{title}</h2>
      <PanelLink location={{ role: 'ADMIN', section }} className="back-link">
        <i className="pi pi-arrow-left" aria-hidden="true" /> Cambiar selección
      </PanelLink>
      <CrudTable key={`${resource}:${id}`} resource={resource} parent={id} options={options}
        rows={rows.map(row => ({
          id: row.id ?? row.roleId ?? row.moduloId!,
          displayName: relation.name(row, rows) ?? 'Registro no disponible',
          estado: 'active' in relation ? relation.active(row) : row.estado,
          values: editableValues(resource, row),
        }))} />
    </section>;
  }

  const [data, roles] = await Promise.all([
    fetchRows(listing.path),
    section === 'usuarios' ? fetchRows('/roles') : Promise.resolve([]),
  ]);
  return <section className="admin-section">
    <h2>{title}</h2>
    {relation && <p>Selecciona un registro para consultar sus relaciones.</p>}
    {relation ? <RecordSelector key={section} section={section}
        rows={data.map(row => ({ id: row.id, name: listing.name(row) ?? row.id, estado: row.estado }))} />
      : <CrudTable key={section} resource={section as keyof typeof listings}
        options={roles.filter(role => role.estado).map(role => ({ value: role.id, label: role.rol ?? role.id }))}
        rows={data.map(row => ({
          id: row.id, displayName: listing.name(row) ?? row.id, estado: row.estado,
          values: editableValues(section as keyof typeof listings, row),
        }))} />}
  </section>;
}
