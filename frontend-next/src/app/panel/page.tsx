import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { ProtectedShell } from '../../components/protected-shell';
import { RolePanelMenu } from '../../components/role-panel-menu';
import { AdminSection } from '../../components/admin-section';
import { AdminDashboard, type DashboardData } from '../../components/admin-dashboard';
import { ConjuntoManagement } from '../../components/conjunto-management';
import { conjuntoRole, isConjuntoSection } from '../../lib/conjunto-resources';
import { containsPanelSection, panelCookie, panelSectionUrl, type PanelLocation } from '../../lib/panel-location';
import { getWithSession, requireProfile, requireRoleNavigation } from '../../lib/session';

export default async function PanelPage() {
  const [navigation, cookieStore, profile] = await Promise.all([requireRoleNavigation(), cookies(), requireProfile()]);
  let location: PanelLocation | undefined;
  try {
    location = JSON.parse(cookieStore.get(panelCookie)?.value ?? 'null') ?? undefined;
  } catch {
    redirect('/roles');
  }
  if (!location) redirect('/roles');
  const { role, section, id } = location;
  const selected = navigation.find(item => item.rol === role);
  if (!selected) redirect('/roles');
  if (section && ((role !== 'ADMIN' && (role !== conjuntoRole || !isConjuntoSection(section)))
    || !containsPanelSection(selected.items, panelSectionUrl(role, section)))) {
    notFound();
  }

  const title = selected.modulos.length === 1 ? selected.modulos[0].nombre : role;
  const dashboard = role === 'ADMIN' && !section ? await getWithSession<DashboardData>('/users/dashboard') : null;
  return <ProtectedShell title={title} username={profile.username} role={role} hasSection={!!section || !!dashboard || role === conjuntoRole}
    menu={<RolePanelMenu role={role} items={selected.items}
      currentUrl={section ? panelSectionUrl(role, section) : undefined} />}>
    {section ? <div className="protected-card">{role === conjuntoRole && isConjuntoSection(section)
      ? <ConjuntoManagement key={section} section={section} /> : <AdminSection section={section} id={id} />}</div>
      : dashboard ? <AdminDashboard name={profile.nombres || profile.username} lastLogin={profile.ultimoAcceso} data={dashboard} />
      : role === conjuntoRole ? <section className="protected-card conjunto-plan-card"><ConjuntoManagement section="plano" /></section>
      : <section className="protected-card">
        <h2>Módulos del rol</h2>
        {selected.modulos.length ? <ul className="protected-modules">
          {selected.modulos.map(modulo => <li key={modulo.id}>
            <i className="pi pi-th-large" aria-hidden="true" />{modulo.nombre}
          </li>)}
        </ul> : <p>No hay módulos asignados a este rol.</p>}
      </section>}
  </ProtectedShell>;
}
