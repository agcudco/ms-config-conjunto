'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { ProgressSpinner } from 'primereact/progressspinner';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { definitions, endpointFor, hierarchy, relations, listAll, toPayload, type Row } from '../../../../lib/conjunto-form';

export default function ConjuntoResourcePage() {
    const { resource } = useParams() as { resource: string };
    const endpoint = endpointFor(resource);
    const config = definitions[endpoint];
    const [rows, setRows] = useState<Row[]>([]);
    const [catalogs, setCatalogs] = useState<Record<string, Row[]>>({});
    const [loading, setLoading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [dialog, setDialog] = useState(false);
    const [viewOnly, setViewOnly] = useState(false);
    const [selected, setSelected] = useState<Row | null>(null);
    const [form, setForm] = useState<Record<string, string>>({});
    const [filters, setFilters] = useState<Record<string, string>>({});
    const toast = useRef<Toast>(null);
    const load = useCallback(async () => {
        if (!config) return;
        setLoading(true);
        try {
            const sources = relations.filter(relation => config.relations.includes(relation.key));
            const [records, ...lists] = await Promise.all([listAll(endpoint), ...sources.map(source => listAll(source.resource))]);
            setRows(records);
            setCatalogs(Object.fromEntries(sources.map((source, index) => [source.key, lists[index]])));
        } catch (error) { toast.current?.show({ severity: 'error', summary: 'Error', detail: String(error) }); }
        finally { setLoading(false); }
    }, [config, endpoint]);
    useEffect(() => { setDialog(false); setFilters({}); load(); }, [load]);
    function open(row: Row | null, readonly = false) {
        const values: Record<string, string> = row ? Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null).map(([key, value]) => [key, String(value)])) : { estado: 'ACTIVO' };
        if (row && endpoint === 'pisos') {
            const block = catalogs.bloqueId?.find(item => item.id === row.bloqueId);
            if (block) for (const key of ['conjuntoId', 'etapaId', 'manzanaId']) if (block[key]) values[key] = String(block[key]);
        }
        for (const key of [...hierarchy].reverse()) {
            const related = catalogs[key]?.find(item => item.id === values[key]);
            if (related) for (const ancestor of hierarchy.slice(0, hierarchy.indexOf(key))) if (!values[ancestor] && related[ancestor]) values[ancestor] = String(related[ancestor]);
        }
        if (!row) {
            Object.assign(values, filters);
            if (!values.conjuntoId && catalogs.conjuntoId?.length === 1) values.conjuntoId = String(catalogs.conjuntoId[0].id);
        }
        setSelected(row); setForm(values); setViewOnly(readonly); setDialog(true);
    }
    function changeRelation(key: string, value: string | null) {
        setForm(previous => {
            const next = { ...previous, [key]: value || '' };
            for (const child of hierarchy.slice(hierarchy.indexOf(key) + 1)) delete next[child];
            return next;
        });
    }
    async function save(event: FormEvent) {
        event.preventDefault(); if (busy) return; setBusy(true);
        try {
            const response = await fetch(`/api/backend/conjunto/${endpoint}${selected ? `/${selected.id}` : ''}`, { method: selected ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(toPayload(endpoint, form)) });
            if (!response.ok) { const error = await response.json(); throw new Error(error.message || error.detalle || 'Revisa los datos y las relaciones seleccionadas.'); }
            setDialog(false); toast.current?.show({ severity: 'success', summary: 'Guardado', detail: 'Registro guardado correctamente.' }); await load();
        } catch (error) { toast.current?.show({ severity: 'error', summary: 'No se pudo guardar', detail: String(error) }); }
        finally { setBusy(false); }
    }
    if (!config) return <div className="card">Esta opción no tiene un formulario configurado.</div>;
    function deactivate(row: Row, deleting = false) {
        confirmDialog({ header: deleting ? 'Eliminar registro' : 'Desactivar registro', message: deleting ? '¿Deseas eliminar este registro del listado?' : '¿Deseas desactivar este registro?', icon: 'pi pi-exclamation-triangle', acceptLabel: 'Confirmar', rejectLabel: 'Cancelar', accept: async () => {
            setBusy(true);
            try {
                const values = Object.fromEntries(Object.entries(row).filter(([, value]) => value != null).map(([key, value]) => [key, String(value)]));
                const response = await fetch(`/api/backend/conjunto/${endpoint}/${row.id}`, { method: deleting ? 'DELETE' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: deleting ? undefined : JSON.stringify(toPayload(endpoint, { ...values, estado: 'INACTIVO' })) });
                if (!response.ok) throw new Error('No se pudo desactivar el registro.');
                toast.current?.show({ severity: 'success', summary: deleting ? 'Registro eliminado' : 'Registro desactivado' }); await load();
            } catch (error) { toast.current?.show({ severity: 'error', summary: 'Error', detail: String(error) }); }
            finally { setBusy(false); }
        } });
    }
    return <div className="card"><Toast ref={toast} /><ConfirmDialog />
        <div className="flex justify-content-between align-items-center mb-4"><h1 className="text-3xl m-0">{config.title}</h1><Button label="Nuevo" icon="pi pi-plus" onClick={() => open(null)} /></div>
        {config.relations.length > 0 && <div className="location-filters mb-3" aria-label="Filtrar por ubicación">
            {relations.filter(relation => config.relations.includes(relation.key)).map(relation => {
                const position = hierarchy.indexOf(relation.key);
                const parent = hierarchy[position - 1];
                const options = (catalogs[relation.key] || []).filter(row => hierarchy.slice(0, position).every(key => !filters[key] || !row[key] || row[key] === filters[key])).map(row => ({ label: String(row.nombre || row.codigo || `Nivel ${row.numeroNivel}`), value: row.id }));
                return <div className="location-filter" key={relation.key}><label htmlFor={`filter-${relation.key}`} className="block font-medium"><i className="pi pi-filter mr-2" />{relation.label}</label>
                    <Dropdown inputId={`filter-${relation.key}`} value={filters[relation.key] || null} options={options} showClear className="w-full" placeholder={`Selecciona ${relation.label.toLowerCase()}`} disabled={loading || !!(parent && !filters[parent])} onChange={e => setFilters(previous => {
                        const next = { ...previous, [relation.key]: e.value || '' };
                        for (const child of hierarchy.slice(position + 1)) delete next[child];
                        return next;
                    })} />
                </div>;
            })}
        </div>}
        <DataTable value={rows.filter(row => {
            const ancestors = endpoint === 'pisos' ? catalogs.bloqueId?.find(block => block.id === row.bloqueId) : undefined;
            return Object.entries(filters).every(([key, value]) => !value || (row[key] ?? ancestors?.[key]) === value);
        })} loading={loading} paginator rows={10} rowsPerPageOptions={[5, 10, 15, 20]} stripedRows emptyMessage="No existen registros para la selección">
            <Column field="codigo" header="Código" sortable /><Column field={endpoint === 'pisos' ? 'numeroNivel' : 'nombre'} header={endpoint === 'pisos' ? 'Nivel' : 'Nombre'} sortable />
            <Column field="descripcion" header="Observaciones" /><Column field="estado" header="Estado" />
            <Column header="Acciones" style={{ minWidth: '11rem' }} body={(row: Row) => <div className="flex gap-1"><Button icon="pi pi-pencil" text rounded aria-label="Editar" tooltip="Editar" onClick={() => open(row)} /><Button icon="pi pi-ban" text rounded severity="warning" aria-label="Desactivar" tooltip="Desactivar" disabled={row.estado === 'INACTIVO'} onClick={() => deactivate(row)} /><Button icon="pi pi-trash" text rounded severity="danger" aria-label="Eliminar" tooltip="Eliminar" onClick={() => deactivate(row, true)} /><Button icon="pi pi-eye" text rounded aria-label="Mostrar información" tooltip="Mostrar información" onClick={() => open(row, true)} /></div>} />
        </DataTable>
        <Dialog header={viewOnly ? 'Información del registro' : selected ? 'Editar registro' : 'Nuevo registro'} visible={dialog} modal style={{ width: 'min(50rem,95vw)' }} onHide={() => !busy && setDialog(false)}>
            <form onSubmit={save}><div className="grid">
                {relations.filter(relation => config.relations.includes(relation.key)).map(relation => {
                    const position = hierarchy.indexOf(relation.key);
                    const parent = hierarchy[position - 1];
                    const options = (catalogs[relation.key] || []).filter(row => {
                        if (viewOnly || row.id === form[relation.key]) return true;
                        if (row.estado === 'INACTIVO') return false;
                        // Piso has only bloqueId; the other records expose their ancestors.
                        return hierarchy.slice(0, position).every(key => !form[key] || !row[key] || row[key] === form[key]);
                    }).map(row => ({ label: String(row.nombre || row.codigo || `Nivel ${row.numeroNivel}`), value: row.id }));
                    const required = relation.key === 'conjuntoId' || (endpoint === 'pisos' && relation.key === 'bloqueId');
                    return <div className="col-12 md:col-6" key={relation.key}><label htmlFor={relation.key} className="block mb-2">{relation.label}{required ? ' *' : ''}</label>
                        <Dropdown inputId={relation.key} value={form[relation.key] || null} options={options} showClear={!required} required={required} disabled={viewOnly || !!(parent && !form[parent])} placeholder={`Selecciona ${relation.label.toLowerCase()}`} emptyMessage="No hay registros disponibles" className="w-full" onChange={e => changeRelation(relation.key, e.value)} />
                    </div>;
                })}
                {endpoint === 'etapas' && ['codigo', 'nombre'].map(key => <div className="col-12 md:col-6" key={key}><label className="block mb-2">{key === 'codigo' ? 'Código' : 'Nombre'}</label><InputText className="w-full" disabled value={form[key] || 'Generado automáticamente al guardar'} /></div>)}
                {config.fields.map(field => <div className="col-12 md:col-6" key={field.key}><label htmlFor={field.key} className="block mb-2">{field.label}{field.required ? ' *' : ''}</label>
                    {field.options ? <Dropdown inputId={field.key} className="w-full" value={form[field.key] || null} options={field.options} placeholder="Selecciona" required={field.required} disabled={viewOnly} onChange={e => setForm({ ...form, [field.key]: e.value })} />
                        : field.type === 'number' ? <InputNumber inputId={field.key} className="w-full" value={form[field.key] ? Number(form[field.key]) : null} maxFractionDigits={4} required={field.required} disabled={viewOnly} onValueChange={e => setForm({ ...form, [field.key]: e.value == null ? '' : String(e.value) })} />
                        : <InputText id={field.key} className="w-full" value={form[field.key] || ''} required={field.required} disabled={viewOnly} onChange={e => setForm({ ...form, [field.key]: e.target.value })} />}
                </div>)}
                <div className="col-12 md:col-6"><label htmlFor="descripcion" className="block mb-2">Observaciones</label><InputText id="descripcion" className="w-full" value={form.descripcion || ''} disabled={viewOnly} onChange={e => setForm({ ...form, descripcion: e.target.value })} /></div>
                <div className="col-12 md:col-6"><label htmlFor="estado" className="block mb-2">Estado</label><Dropdown inputId="estado" className="w-full" value={form.estado || 'ACTIVO'} options={['ACTIVO', 'INACTIVO']} disabled={viewOnly} onChange={e => setForm({ ...form, estado: e.value })} /></div>
            </div><div className="flex justify-content-end gap-2 mt-4"><Button type="button" label="Cerrar" icon="pi pi-times" text disabled={busy} onClick={() => setDialog(false)} />{!viewOnly && <Button type="submit" label="Guardar" icon="pi pi-check" disabled={busy} />}</div></form>
        </Dialog>
        <Dialog visible={busy} closable={false} modal header="Guardando" style={{ width: '16rem' }} onHide={() => undefined}><div className="flex justify-content-center"><ProgressSpinner /></div></Dialog>
    </div>;
}
