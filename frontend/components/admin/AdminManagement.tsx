'use client';
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Avatar } from 'primereact/avatar';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { ProgressSpinner } from 'primereact/progressspinner';
import { adminConfigs, adminList, adminPayload, adminRequest, type AdminRecord } from '../../lib/admin';
import PasswordReset from './PasswordReset';

type Form = Record<string, string | boolean | number | null>;
export default function AdminManagement({ section }: { section: string }) {
    const config = adminConfigs[section];
    const isUserRoles = section === 'roles-usuario';
    const isAssignments = isUserRoles || section === 'modulos-rol';
    const [rows, setRows] = useState<AdminRecord[]>([]);
    const [users, setUsers] = useState<AdminRecord[]>([]);
    const [roles, setRoles] = useState<AdminRecord[]>([]);
    const [modules, setModules] = useState<AdminRecord[]>([]);
    const [owner, setOwner] = useState('');
    const [loading, setLoading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [visible, setVisible] = useState(false);
    const [editing, setEditing] = useState<AdminRecord | null>(null);
    const [readonly, setReadonly] = useState(false);
    const [form, setForm] = useState<Form>({ estado: true });
    const [username, setUsername] = useState('');
    const [avatar, setAvatar] = useState<string | null>(null);
    const toast = useRef<Toast>(null);
    const endpoint = section === 'menus' ? owner ? `modulos/${owner}/menus` : '' : isAssignments ? owner ? isUserRoles ? `user-roles/user/${owner}` : `roles/${owner}/modulos` : '' : config?.endpoint;
    const refresh = useCallback(async () => {
        if (!endpoint) { setRows([]); return; }
        setLoading(true);
        try { setRows(await adminList(endpoint)); }
        catch (error) { toast.current?.show({ severity: 'error', summary: 'Error al cargar', detail: String(error) }); }
        finally { setLoading(false); }
    }, [endpoint]);
    useEffect(() => { refresh(); }, [refresh]);
    useEffect(() => {
        let cancelled = false;
        const tasks = [isUserRoles ? adminList('users') : Promise.resolve([]), section === 'usuarios' || isAssignments ? adminList('roles') : Promise.resolve([]), section === 'menus' || section === 'modulos-rol' ? adminList('modulos') : Promise.resolve([])];
        Promise.all(tasks).then(([u, r, m]) => { if (!cancelled) { setUsers(u); setRoles(r); setModules(m); } }).catch(error => toast.current?.show({ severity: 'error', summary: 'Error en catálogos', detail: String(error) }));
        return () => { cancelled = true; };
    }, [section, isUserRoles, isAssignments]);
    useEffect(() => {
        if (section !== 'usuarios' || editing || !visible) return;
        setUsername('');
        if (String(form.nombres || '').trim().length < 2 || String(form.apellidos || '').trim().length < 2) return;
        let cancelled = false;
        const timer = setTimeout(() => { adminRequest<{ username: string }>('users/username-preview', 'POST', { nombres: form.nombres, apellidos: form.apellidos }).then(data => { if (!cancelled) setUsername(data.username); }).catch(() => undefined); }, 500);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [section, editing, visible, form.nombres, form.apellidos]);
    async function open(row: AdminRecord | null, view = false) {
        setEditing(row); setReadonly(view); setUsername(String(row?.username || '')); setAvatar(null);
        setForm(row ? Object.fromEntries(Object.entries(row).filter(([, value]) => ['string', 'boolean', 'number'].includes(typeof value)).map(([key, value]) => [key, key === 'fechaNacimiento' ? String(value).slice(0, 10) : value as string | boolean | number])) : { estado: true, orden: 0 });
        setVisible(true);
        if (row && view && section === 'usuarios') {
            try { const data = await adminRequest<{ avatar: string | null }>(`users/${row.id}/avatar`); setAvatar(data.avatar); } catch { /* Initials remain visible if no avatar is available. */ }
        }
    }
    function notifyError(error: unknown) { toast.current?.show({ severity: 'error', summary: 'Operación rechazada', detail: String(error) }); }
    async function save(event: FormEvent) {
        event.preventDefault(); if (busy) return; setBusy(true);
        try {
            if (isAssignments) {
                if (isUserRoles) await adminRequest('user-roles', 'POST', { userId: owner, roleId: form.roleId });
                else await adminRequest(`roles/${owner}/modulos`, 'POST', { moduloId: form.moduloId });
            } else await adminRequest(`${endpoint}${editing ? `/${editing.id}` : ''}`, editing ? 'PATCH' : 'POST', adminPayload(section, form, !!editing));
            setVisible(false); toast.current?.show({ severity: 'success', summary: 'Guardado', detail: 'La información se guardó correctamente.' }); await refresh();
        } catch (error) { notifyError(error); } finally { setBusy(false); }
    }
    function remove(row: AdminRecord, deleting = false) {
        confirmDialog({ header: isAssignments || deleting ? 'Eliminar registro' : 'Desactivar registro', message: deleting ? '¿Confirmas eliminar este registro? Se aplicará la eliminación definida por el servicio.' : '¿Confirmas desactivar este registro?', icon: 'pi pi-exclamation-triangle', acceptLabel: 'Confirmar', rejectLabel: 'Cancelar', acceptIcon: 'pi pi-check', rejectIcon: 'pi pi-times', accept: async () => {
            setBusy(true);
            try {
                const path = isAssignments ? isUserRoles ? `user-roles/${owner}/${row.roleId}` : `roles/${owner}/modulos/${row.moduloId}` : `${endpoint}/${row.id}`;
                if (!isAssignments && !deleting) await adminRequest(path, 'PATCH', { estado: false });
                else await adminRequest(path, 'DELETE');
                toast.current?.show({ severity: 'success', summary: 'Operación completada' }); await refresh();
            } catch (error) { notifyError(error); } finally { setBusy(false); }
        } });
    }
    const title = config?.title || (isUserRoles ? 'Roles por usuario' : 'Módulos por rol');
    const ownerOptions = (isUserRoles ? users : section === 'menus' ? modules : roles).map(row => ({ label: String(row.username || row.nombre || row.rol), value: row.id }));
    const assignmentOptions = (isUserRoles ? roles : modules).filter(row => row.estado !== false && !rows.some(assignment => (isUserRoles ? assignment.roleId : assignment.moduloId) === row.id)).map(row => ({ label: String(row.rol || row.nombre), value: row.id }));
    const parents = rows.filter(row => row.id !== editing?.id && row.estado !== false && !isDescendant(row.id, editing?.id, rows)).map(row => ({ label: String(row.label), value: row.id }));
    if (section === 'restablecer-contrasena') return <PasswordReset />;
    return <div className="card"><Toast ref={toast} /><ConfirmDialog />
        <div className="flex align-items-center justify-content-between gap-3 mb-4"><div><span className="text-primary text-sm font-semibold">ADMINISTRACIÓN</span><h1 className="text-3xl mt-2 mb-0">{title}</h1></div><Button icon="pi pi-plus" aria-label="Nuevo registro" tooltip="Nuevo" disabled={!endpoint || loading} onClick={() => open(null)} /></div>
        {(isAssignments || section === 'menus') && <div className="mb-4" style={{ maxWidth: '25rem' }}><label htmlFor="owner" className="block mb-2"><i className="pi pi-link mr-2" />{isUserRoles ? 'Usuario' : section === 'menus' ? 'Módulo' : 'Rol'}</label><Dropdown inputId="owner" className="w-full" value={owner || null} options={ownerOptions} placeholder="Selecciona un registro" onChange={e => { setOwner(e.value); setRows([]); }} /></div>}
        <DataTable value={rows} loading={loading} paginator rows={5} rowsPerPageOptions={[5, 10, 15, 20, 50]} stripedRows emptyMessage={endpoint ? 'No hay registros.' : 'Selecciona un registro para consultar sus relaciones.'}>
            {isAssignments ? <Column header={isUserRoles ? 'Rol' : 'Módulo'} body={(row: AdminRecord) => String(isUserRoles ? row.role?.rol || '' : row.modulo?.nombre || '')} /> : config.columns.map(([key, label]) => <Column key={key} field={key} header={label} sortable />)}
            <Column header="Estado" body={(row: AdminRecord) => <span className={row.estado === false ? 'text-red-500' : 'text-green-600'}>{row.estado === false ? 'Inactivo' : 'Activo'}</span>} />
            <Column header="Acciones" style={{ minWidth: '11rem' }} body={(row: AdminRecord) => <div className="flex gap-1">{!isAssignments && <><Button icon="pi pi-pencil" rounded text aria-label="Editar" tooltip="Editar" onClick={() => open(row)} /><Button icon="pi pi-ban" severity="warning" rounded text aria-label="Desactivar" tooltip="Desactivar" disabled={row.estado === false} onClick={() => remove(row)} /></>}<Button icon="pi pi-trash" severity="danger" rounded text aria-label={isAssignments ? 'Quitar asignación' : 'Eliminar'} tooltip={isAssignments ? 'Quitar asignación' : 'Eliminar'} onClick={() => remove(row, true)} />{!isAssignments && <Button icon="pi pi-eye" rounded text aria-label="Mostrar información" tooltip="Mostrar información" onClick={() => open(row, true)} />}</div>} />
        </DataTable>
        <Dialog header={`${readonly ? 'Información' : editing ? 'Editar' : 'Nuevo'} · ${title}`} visible={visible} modal style={{ width: 'min(48rem,95vw)' }} onHide={() => !busy && setVisible(false)}>
            <form onSubmit={save}><div className="grid">
                {readonly && section === 'usuarios' && <div className="col-12"><Avatar image={avatar || undefined} label={avatar ? undefined : String(form.nombres || 'U').slice(0, 1)} size="xlarge" shape="circle" /></div>}
                {isAssignments ? <div className="col-12"><label htmlFor="assignment" className="block mb-2">{isUserRoles ? 'Rol' : 'Módulo'}</label><Dropdown inputId="assignment" className="w-full" required value={form[isUserRoles ? 'roleId' : 'moduloId'] || null} options={assignmentOptions} placeholder="Selecciona" onChange={e => setForm({ ...form, [isUserRoles ? 'roleId' : 'moduloId']: e.value })} /></div> : <>
                    {config.fields.map(field => <div className="col-12 md:col-6" key={field.key}><label htmlFor={field.key} className="block mb-2 text-sm"><i className={`pi ${field.type === 'email' ? 'pi-envelope' : field.type === 'date' ? 'pi-calendar' : 'pi-pencil'} mr-2`} />{field.label}</label>{field.type === 'number' ? <InputNumber inputId={field.key} className="w-full" min={0} max={2147483647} disabled={readonly} value={Number(form[field.key] || 0)} onValueChange={e => setForm({ ...form, [field.key]: e.value || 0 })} /> : <InputText id={field.key} className="w-full p-inputtext-sm" type={field.type || 'text'} value={String(form[field.key] || '')} required={field.required} maxLength={field.maxLength} pattern={field.pattern} disabled={readonly || (!!editing && field.key === 'cedula')} onChange={e => setForm({ ...form, [field.key]: e.target.value })} />}</div>)}
                    {section === 'usuarios' && <><div className="col-12 md:col-6"><label className="block mb-2 text-sm"><i className="pi pi-user mr-2" />Usuario generado</label><InputText className="w-full p-inputtext-sm" value={username} disabled /><small className="text-500">Generado automáticamente a partir de nombres y apellidos.</small></div>{!editing && <><div className="col-12 md:col-6"><label className="block mb-2 text-sm"><i className="pi pi-lock mr-2" />Contraseña inicial</label><InputText className="w-full p-inputtext-sm" value={String(form.cedula || '')} disabled /><small className="text-500">La contraseña inicial corresponde a la cédula.</small></div><div className="col-12 md:col-6"><label htmlFor="roleId" className="block mb-2 text-sm"><i className="pi pi-shield mr-2" />Rol inicial</label><Dropdown inputId="roleId" className="w-full" value={form.roleId || null} showClear options={roles.filter(role => role.estado !== false).map(role => ({ label: String(role.rol), value: role.id }))} onChange={e => setForm({ ...form, roleId: e.value })} placeholder="Selecciona un rol" /></div></>}</>}
                    {section === 'menus' && <div className="col-12 md:col-6"><label htmlFor="padreId" className="block mb-2 text-sm"><i className="pi pi-sitemap mr-2" />Menú padre</label><Dropdown inputId="padreId" className="w-full" value={form.padreId || null} options={parents} showClear disabled={readonly} placeholder="Sin padre (menú principal)" onChange={e => setForm({ ...form, padreId: e.value })} /></div>}
                    <div className="col-12 md:col-6"><label htmlFor="estado" className="block mb-2 text-sm"><i className="pi pi-check-circle mr-2" />Estado</label><Dropdown inputId="estado" className="w-full" disabled={readonly} value={form.estado !== false} options={[{ label: 'Activo', value: true }, { label: 'Inactivo', value: false }]} onChange={e => setForm({ ...form, estado: e.value })} /></div>
                </>}
            </div><div className="flex justify-content-end gap-2 mt-4"><Button label="Cerrar" icon="pi pi-times" text type="button" disabled={busy} onClick={() => setVisible(false)} />{!readonly && <Button label="Guardar" icon="pi pi-save" type="submit" disabled={busy} />}</div></form>
        </Dialog>
        <Dialog visible={busy} header="Procesando" modal closable={false} style={{ width: '16rem' }} onHide={() => undefined}><div className="flex justify-content-center"><ProgressSpinner /></div></Dialog>
    </div>;
}
function isDescendant(id: string, parent: string | undefined, rows: AdminRecord[]) {
    if (!parent) return false;
    const visited = new Set<string>(); let current = rows.find(row => row.id === id);
    while (current?.padreId && !visited.has(current.id)) { if (current.padreId === parent) return true; visited.add(current.id); current = rows.find(row => row.id === current?.padreId); }
    return false;
}
