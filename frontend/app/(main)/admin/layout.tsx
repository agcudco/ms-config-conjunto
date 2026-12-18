import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const token = cookies().get('access_token')?.value;
    if (!token) redirect('/auth/login');
    if (cookies().get('selected_role')?.value !== 'ADMIN') redirect('/roles');
    const response = await fetch(`${process.env.USERS_API_URL || 'http://localhost:3001/api/v1'}/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (!response.ok) redirect('/auth/login');
    const user = await response.json();
    if (!user.roles?.includes('ADMIN')) redirect('/roles');
    return <>{children}</>;
}
