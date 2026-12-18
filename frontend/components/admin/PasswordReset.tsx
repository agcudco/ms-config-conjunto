'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AutoComplete } from 'primereact/autocomplete';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Password } from 'primereact/password';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { ProgressSpinner } from 'primereact/progressspinner';
import { adminList, adminRequest, type AdminRecord } from '../../lib/admin';
export default function PasswordReset() {
    const [users, setUsers] = useState<AdminRecord[]>([]);
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [results, setResults] = useState<AdminRecord[]>([]);
    const [selected, setSelected] = useState<AdminRecord | null>(null);
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [busy, setBusy] = useState(false);
    const [loading, setLoading] = useState(true);
    const toast = useRef<Toast>(null);
    useEffect(() => { adminList('users').then(setUsers).catch(error => toast.current?.show({ severity: 'error', summary: 'Error', detail: String(error) })).finally(() => setLoading(false)); }, []);
    function submit(event: FormEvent) {
        event.preventDefault();
        if (password !== confirmation) { toast.current?.show({ severity: 'error', summary: 'Las contraseñas no coinciden' }); return; }
        if (!selected) return;
        const user = selected;
        confirmDialog({ header: 'Confirmar restablecimiento', message: `¿Restablecer la contraseña de ${user.username}? Sus sesiones actuales dejarán de ser válidas.`, icon: 'pi pi-key', acceptLabel: 'Confirmar', rejectLabel: 'Cancelar', acceptIcon: 'pi pi-check', rejectIcon: 'pi pi-times', accept: async () => {
            setBusy(true);
            try { await adminRequest(`users/${user.id}/password`, 'PATCH', { password, confirmPassword: confirmation }); setSelected(null); setPassword(''); setConfirmation(''); toast.current?.show({ severity: 'success', summary: 'Contraseña restablecida' }); }
            catch (error) { toast.current?.show({ severity: 'error', summary: 'Error', detail: String(error) }); }
            finally { setBusy(false); }
        } });
    }
    return <div className="card"><Toast ref={toast} /><ConfirmDialog /><h1 className="text-3xl">Restablecer contraseña</h1><form className="flex flex-wrap gap-2 align-items-end mb-4" onSubmit={event => { event.preventDefault(); const text = query.trim().toLowerCase(); setResults(text ? users.filter(user => [user.username, user.email].some(value => String(value).toLowerCase().includes(text))) : []); }}><div><label htmlFor="reset-query" className="block mb-2"><i className="pi pi-user mr-2" />Usuario o correo</label><AutoComplete inputId="reset-query" value={query} onChange={e => setQuery(String(e.value || ''))} suggestions={suggestions} completeMethod={event => setSuggestions(users.flatMap(user => [String(user.username), String(user.email)]).filter(value => value.toLowerCase().includes(event.query.toLowerCase())).slice(0, 10))} /></div><Button label="Buscar" icon="pi pi-search" type="submit" disabled={loading || !query.trim()} /></form>
        <DataTable value={results} loading={loading} paginator rows={5} rowsPerPageOptions={[5, 10, 15, 20]} emptyMessage="Busca un usuario o correo para continuar."><Column field="nombres" header="Nombres" /><Column field="apellidos" header="Apellidos" /><Column field="username" header="Usuario" /><Column field="email" header="Correo" /><Column header="Acciones" body={(row: AdminRecord) => <Button icon="pi pi-key" text aria-label="Restablecer contraseña" onClick={() => { setSelected(row); setPassword(''); setConfirmation(''); }} />} /></DataTable>
        <Dialog visible={!!selected} modal header={`Nueva contraseña · ${selected?.username || ''}`} style={{ width: 'min(42rem,95vw)' }} onHide={() => !busy && setSelected(null)}><form onSubmit={submit}><div className="grid"><div className="col-12 md:col-6"><label htmlFor="new-password" className="block mb-2">Nueva contraseña</label><Password inputId="new-password" className="w-full" inputClassName="w-full" value={password} onChange={e => setPassword(e.target.value)} toggleMask feedback={false} required minLength={12} maxLength={128} autoComplete="new-password" /></div><div className="col-12 md:col-6"><label htmlFor="confirm-password" className="block mb-2">Confirmar contraseña</label><Password inputId="confirm-password" className="w-full" inputClassName="w-full" value={confirmation} onChange={e => setConfirmation(e.target.value)} toggleMask feedback={false} required minLength={12} maxLength={128} autoComplete="new-password" /></div></div><small className="text-500">Entre 12 y 128 caracteres.</small><div className="flex justify-content-end gap-2 mt-4"><Button label="Cancelar" icon="pi pi-times" text type="button" onClick={() => setSelected(null)} /><Button label="Continuar" icon="pi pi-check" type="submit" disabled={busy} /></div></form></Dialog>
        <Dialog visible={busy} modal closable={false} header="Procesando" style={{ width: '16rem' }} onHide={() => undefined}><div className="flex justify-content-center"><ProgressSpinner /></div></Dialog>
    </div>;
}
