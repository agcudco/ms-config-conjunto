'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import AppMenuitem from './AppMenuitem';
import { MenuProvider } from './context/menucontext';
import type { AppMenuItem } from '@/types';
import { financeMenu } from '@/lib/finance-navigation';
type Item = { label: string; icon?: string; url?: string; items?: Item[] };
const paths: Record<string, string> = {
    'actualizar-conjunto': 'conjunto',
    'gestion-etapas': 'etapas',
    'gestion-manzanas': 'manzanas',
    'gestion-viviendas': 'unidades-inmobiliarias',
    'gestion-bloques-torres': 'bloques',
    'gestion-pisos': 'pisos',
    'gestion-areas': 'areas-comunes',
    'gestion-anexos': 'anexos',
    inactivos: 'inactivos'
};
const adminSections = ['usuarios', 'roles', 'modulos', 'menus', 'roles-usuario', 'modulos-rol', 'restablecer-contrasena'];
function normalize(items: Item[]): AppMenuItem[] {
    return items.map((item) => {
        if (item.url === '/finanzas' && !item.items?.length) return { label: item.label, icon: item.icon, items: financeMenu() };
        const section = item.url?.split('seccion=')[1];
        return {
            label: item.label,
            icon: item.icon,
            to: section && item.url?.startsWith('/roles/ADMIN?') && adminSections.includes(section) ? `/admin/${section}` : section && paths[section] ? `/conjunto/${paths[section]}` : item.url,
            items: item.items?.length ? normalize(item.items) : undefined
        };
    });
}
export default function AppMenu() {
    const pathname = usePathname();
    const selectingRole = pathname === '/roles';
    const [model, setModel] = useState<AppMenuItem[]>([]);
    useEffect(() => {
        let cancelled = false;
        if (selectingRole) {
            setModel([]);
            return;
        }
        Promise.all([fetch('/api/active-role').then((r) => r.json()), fetch('/api/roles').then((r) => r.json())])
            .then(([active, roles]) => {
                const selected = Array.isArray(roles) && roles.find((r: { rol: string }) => r.rol === active.role);
                if (!cancelled && selected)
                    setModel([
                        {
                            label: selected.rol,
                            items: [
                                ...(selected.rol === 'ADMIN' ? [{ label: 'Dashboard', icon: 'pi pi-chart-bar', to: '/admin' }] : []),
                                ...(['ADMIN', 'GESTOR_CONJUNTO'].includes(selected.rol) ? [{ label: 'Copropietarios y viviendas', icon: 'pi pi-users', to: '/conjunto/residentes' }] : []),
                                ...normalize(selected.items || [])
                            ]
                        }
                    ]);
            })
            .catch(() => {
                if (!cancelled) setModel([]);
            });
        return () => {
            cancelled = true;
        };
    }, [selectingRole]);
    return (
        <MenuProvider>
            <ul className="layout-menu">
                {model.map((item, index) => (
                    <AppMenuitem item={item} root index={index} key={item.label} />
                ))}
            </ul>
        </MenuProvider>
    );
}
