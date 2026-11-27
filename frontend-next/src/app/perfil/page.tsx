import { ProtectedShell } from '../../components/protected-shell';
import { ProfileForm, type UserProfile } from '../../components/profile-form';
import { getWithSession } from '../../lib/session';

export default async function ProfilePage() {
  const profile = await getWithSession<UserProfile>('/users/me');
  return (
    <ProtectedShell title="Mi perfil" username={profile.username} view="profile">
      <section className="protected-card protected-profile">
        <ProfileForm profile={profile} />
      </section>
    </ProtectedShell>
  );
}
