import { ProtectedShell } from '../../components/protected-shell';
import { RolePanels } from '../../components/role-panel';
import { requireProfile, requireRoleNavigation } from '../../lib/session';

export default async function RolesPage() {
  const [profile, navigation] = await Promise.all([requireProfile(), requireRoleNavigation()]);
  return (
    <ProtectedShell title="Mis roles" username={profile.username} view="roles">
      <section className="protected-card">
        <p>Selecciona el rol con el que quieres continuar.</p>
        <RolePanels roles={navigation} />
      </section>
    </ProtectedShell>
  );
}
