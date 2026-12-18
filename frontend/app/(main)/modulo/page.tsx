import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ConjuntoMap from '../../../components/conjunto/ConjuntoMap';

export default async function ModulePage() {
    const token = cookies().get('access_token')?.value;
    const role = cookies().get('selected_role')?.value;
    if (!role) redirect('/roles');
    const response = await fetch(`${process.env.USERS_API_URL || 'http://localhost:3001/api/v1'}/menus/mis-roles`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (!response.ok) redirect('/auth/login');
    const selected = (await response.json()).find((item: { rol: string }) => item.rol === role);
    if (!selected) redirect('/roles');
    if (role === 'ADMIN') redirect('/admin');
    if (role === 'RESIDENTE') redirect('/residente');
    if (role === 'GESTOR_CONJUNTO') return <ConjuntoMap />;
    return <div className="card"><span className="text-primary font-semibold">{role}</span><h1>{selected.modulos.map((module: { nombre: string }) => module.nombre).join(' · ') || 'Sin módulos asignados'}</h1><p>Selecciona una opción del menú lateral para comenzar.</p></div>;
}

