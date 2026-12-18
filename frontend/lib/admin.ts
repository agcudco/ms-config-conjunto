export type AdminRecord = { id: string; estado?: boolean; roleId?: string; moduloId?: string; role?: AdminRecord; modulo?: AdminRecord; [key: string]: unknown };
export async function adminRequest<T = AdminRecord>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const response = await fetch(`/api/backend/users/${path}`, { method, cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(Array.isArray(error.message) ? error.message.join('. ') : error.message || `Error ${response.status}`);
    }
    return response.status === 204 ? undefined as T : response.json();
}
export async function adminList(path: string): Promise<AdminRecord[]> {
    const rows: AdminRecord[] = []; let page = 1; let totalPages = 1;
    do {
        const data = await adminRequest<{ data: AdminRecord[]; meta: { totalPages: number } } | AdminRecord[]>(`${path}?page=${page}&limit=100`);
        if (Array.isArray(data)) return data;
        rows.push(...data.data); totalPages = data.meta.totalPages; page++;
    } while (page <= totalPages);
    return rows;
}
export type AdminField = { key: string; label: string; required?: boolean; type?: 'email' | 'date' | 'number'; maxLength?: number; pattern?: string };
export const adminConfigs: Record<string, { title: string; endpoint: string; fields: AdminField[]; columns: [string, string][] }> = {
    usuarios: { title: 'Usuarios', endpoint: 'users', fields: [
        { key: 'cedula', label: 'Cédula', required: true, maxLength: 10, pattern: '[0-9]{10}' },
        { key: 'nombres', label: 'Nombres', required: true, maxLength: 100 }, { key: 'apellidos', label: 'Apellidos', required: true, maxLength: 100 },
        { key: 'email', label: 'Correo', type: 'email', required: true, maxLength: 150 }, { key: 'telefono', label: 'Teléfono', required: true, maxLength: 10, pattern: '[0-9]{10}' },
        { key: 'fechaNacimiento', label: 'Fecha de nacimiento', type: 'date', required: true }
    ], columns: [['nombres', 'Nombres'], ['apellidos', 'Apellidos'], ['email', 'Correo'], ['username', 'Usuario']] },
    roles: { title: 'Roles', endpoint: 'roles', fields: [{ key: 'rol', label: 'Nombre del rol', required: true, maxLength: 50, pattern: '[A-Za-z0-9_]{2,50}' }], columns: [['rol', 'Rol']] },
    modulos: { title: 'Módulos', endpoint: 'modulos', fields: [{ key: 'codigo', label: 'Código', required: true, maxLength: 50, pattern: '[A-Za-z0-9_]{2,50}' }, { key: 'nombre', label: 'Nombre', required: true, maxLength: 100 }, { key: 'descripcion', label: 'Descripción', maxLength: 255 }, { key: 'imagenUrl', label: 'URL de imagen', maxLength: 1000 }], columns: [['codigo', 'Código'], ['nombre', 'Nombre'], ['descripcion', 'Descripción']] },
    menus: { title: 'Menús por módulo', endpoint: '', fields: [{ key: 'label', label: 'Etiqueta', required: true, maxLength: 100 }, { key: 'icon', label: 'Icono PrimeIcons', maxLength: 100 }, { key: 'url', label: 'Ruta interna', maxLength: 255 }, { key: 'orden', label: 'Orden', type: 'number' }], columns: [['label', 'Etiqueta'], ['icon', 'Icono'], ['url', 'Ruta'], ['orden', 'Orden']] }
};
export function adminPayload(section: string, form: Record<string, string | boolean | number | null>, editing: boolean) {
    const payload: Record<string, unknown> = { estado: form.estado !== false };
    for (const field of adminConfigs[section].fields) {
        if (section === 'usuarios' && editing && field.key === 'cedula') continue;
        if (form[field.key] !== undefined && form[field.key] !== '') payload[field.key] = field.type === 'number' ? Number(form[field.key]) : form[field.key];
        else if (section === 'menus' && ['icon', 'url'].includes(field.key)) payload[field.key] = null;
    }
    if (section === 'usuarios' && !editing && form.roleId) payload.roleId = form.roleId;
    if (section === 'menus') payload.padreId = form.padreId || null;
    return payload;
}
