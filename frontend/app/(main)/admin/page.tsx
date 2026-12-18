import { cookies } from 'next/headers';
import Link from 'next/link';
type Recent = { id: string; nombres: string; apellidos: string; username: string };
export default async function Dashboard() {
    const base = process.env.USERS_API_URL || 'http://localhost:3001/api/v1';
    const headers = { Authorization: `Bearer ${cookies().get('access_token')?.value}` };
    const [statsResponse, profileResponse] = await Promise.all([fetch(`${base}/users/dashboard`, { headers, cache: 'no-store' }), fetch(`${base}/auth/me`, { headers, cache: 'no-store' })]);
    if (!statsResponse.ok || !profileResponse.ok) return <div className="card">No se pudo cargar el resumen de administración.</div>;
    const stats = await statsResponse.json(); const identity = await profileResponse.json();
    const detail = await fetch(`${base}/users/${identity.userId}`, { headers, cache: 'no-store' });
    const profile = detail.ok ? await detail.json() : identity;
    return <div className="grid"><div className="col-12"><div className="card"><span className="text-primary font-semibold">ADMINISTRACIÓN</span><h1>Bienvenido, {profile.nombres || profile.username}</h1><p className="text-600">Último acceso registrado: {profile.ultimoAcceso ? new Date(profile.ultimoAcceso).toLocaleString('es-EC', { timeZone: 'America/Guayaquil' }) : 'No registrado'}</p></div></div>
        {[['Total de usuarios', stats.total, 'pi-users'], ['Activos', stats.activos, 'pi-check-circle'], ['Inactivos', stats.inactivos, 'pi-ban']].map(([label, value, icon]) => <div className="col-12 md:col-4" key={label}><div className="card flex align-items-center gap-3"><i className={`pi ${icon} text-primary text-2xl`} /><div><span className="text-500">{label}</span><strong className="block text-3xl mt-2">{value}</strong></div></div></div>)}
        <div className="col-12 md:col-7"><div className="card"><h2 className="text-xl">Usuarios recientes</h2>{stats.recientes.map((user: Recent) => <div key={user.id} className="flex justify-content-between py-3 border-bottom-1 surface-border"><span>{user.nombres} {user.apellidos}</span><span className="text-500">{user.username}</span></div>)}</div></div>
        <div className="col-12 md:col-5"><div className="card"><h2 className="text-xl">Accesos de administración</h2>{[['usuarios', 'Usuarios', 'pi-users'], ['roles', 'Roles', 'pi-shield'], ['modulos', 'Módulos', 'pi-th-large'], ['menus', 'Menús', 'pi-sitemap']].map(([route, label, icon]) => <Link key={route} href={`/admin/${route}`} className="flex align-items-center gap-2 p-3 border-round hover:surface-100"><i className={`pi ${icon}`} />{label}<i className="pi pi-angle-right ml-auto" /></Link>)}</div></div>
    </div>;
}
