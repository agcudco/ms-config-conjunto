'use client';
import { useEffect, useState } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { useRouter } from 'next/navigation';

type RoleModule = { id: string; nombre: string };
type Role = { rol: string; modulos: RoleModule[]; items?: { id: string; label: string; icon?: string; url?: string; items?: unknown[] }[] };

export default function RoleSelection() {
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    async function selectRole(role: Role) {
        const response = await fetch('/api/active-role', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: role.rol }) });
        if (response.ok) { window.location.assign('/modulo'); }
    }
    useEffect(() => { fetch('/api/roles').then((r) => r.ok ? r.json() : Promise.reject()).then(setRoles).catch(() => router.replace('/auth/login')).finally(() => setLoading(false)); }, [router]);
    if (loading) return <div className="flex justify-content-center p-8"><ProgressSpinner /></div>;
    return <div className="grid"><div className="col-12"><div className="card"><span className="text-primary font-semibold">ESPACIOS DE TRABAJO</span><h1 className="text-900 mt-2">Selecciona tu rol</h1><p className="text-600">Elige el rol para cargar sus módulos y opciones autorizadas.</p></div></div>{roles.map((role) => <div className="col-12 md:col-6 xl:col-4" key={role.rol}><Card title={role.rol} subTitle={`${role.modulos.length} módulo(s)`} className="h-full"><ul className="list-none p-0 text-600">{role.modulos.map((module) => <li key={module.id} className="mb-2"><i className="pi pi-th-large mr-2 text-primary" />{module.nombre}</li>)}</ul><Button label="Entrar al módulo" icon="pi pi-arrow-right" iconPos="right" className="w-full mt-3" onClick={() => selectRole(role)} /></Card></div>)}</div>;
}
