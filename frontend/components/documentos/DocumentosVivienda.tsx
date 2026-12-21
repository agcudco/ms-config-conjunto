'use client';
import { useEffect, useState, FormEvent } from 'react';
import { Dialog } from 'primereact/dialog';
import { FinanceTable } from '../finanzas/FinanceTable';
import styles from '../finanzas/Finance.module.css';

const base = '/api/backend/conjunto/documentos';
type Doc = { id: string; nombre: string; descripcion?: string; categoria: string; mime: string; tamano: number; compartido: boolean };
async function call(path: string, method = 'GET', body?: unknown) {
    const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' });
    if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error(e.detail || 'No se pudo completar la operación');
    }
    return r.status === 204 ? undefined : r.json().catch(() => undefined);
}
export function PreviewButton({ url, label = 'Previsualizar' }: { url: string; label?: string }) {
    const [src, setSrc] = useState('');
    const [error, setError] = useState('');
    useEffect(
        () => () => {
            if (src) URL.revokeObjectURL(src);
        },
        [src]
    );
    const open = async () => {
        setError('');
        try {
            const r = await fetch(url, { cache: 'no-store' });
            if (!r.ok) throw new Error('No se pudo abrir el archivo');
            setSrc(URL.createObjectURL(await r.blob()));
        } catch (e) {
            setError((e as Error).message);
        }
    };
    return (
        <>
            <button type="button" className="p-button p-component p-button-text" onClick={() => void open()}>
                {label}
            </button>
            {error && <span role="alert">{error}</span>}
            <Dialog header="Vista previa" visible={!!src} onHide={() => setSrc('')} modal style={{ width: 'min(900px, 94vw)' }}>
                {src && <iframe title="Vista previa del archivo" src={src} style={{ width: '100%', height: '70vh', border: 0 }} />}
            </Dialog>
        </>
    );
}
export default function DocumentosVivienda({ unidadId, admin = false }: { unidadId: string; admin?: boolean }) {
    const [docs, setDocs] = useState<Doc[]>([]);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [dialog, setDialog] = useState<'nuevo' | 'editar' | 'retirar' | null>(null);
    const [selected, setSelected] = useState<Doc | null>(null);
    const load = async () => {
        const d = await call('/unidades/' + unidadId);
        setDocs(d || []);
    };
    useEffect(() => {
        setDocs([]);
        setDialog(null);
        setError('');
        load().catch((e) => setError(e.message));
    }, [unidadId]);
    const open = (kind: 'nuevo' | 'editar' | 'retirar', doc: Doc | null = null) => {
        setError('');
        setSelected(doc);
        setDialog(kind);
    };
    const save = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setError('');
        setBusy(true);
        try {
            if (dialog === 'nuevo') {
                const file = f.get('archivo') as File;
                if (!file?.size || file.size > 5242880 || !['application/pdf', 'image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error('Seleccione un PDF, PNG, JPEG o WebP de hasta 5 MB.');
                const contenido = await new Promise<string>((resolve, reject) => {
                    const r = new FileReader();
                    r.onload = () => resolve(String(r.result).split(',')[1]);
                    r.onerror = reject;
                    r.readAsDataURL(file);
                });
                await call('/unidades/' + unidadId, 'POST', { nombre: f.get('nombre') || file.name, descripcion: f.get('descripcion'), categoria: f.get('categoria'), mime: file.type, contenido });
            } else if (selected && dialog === 'editar') {
                await call('/' + selected.id, 'PATCH', { nombre: f.get('nombre'), descripcion: f.get('descripcion') });
            } else if (selected && dialog === 'retirar') {
                await call('/' + selected.id, 'DELETE');
            }
            setDialog(null);
            await load();
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };
    return (
        <section className={styles.records}>
            <div className={styles.header}>
                <h3>Documentos de la vivienda</h3>
                <button type="button" className="p-button p-component" onClick={() => open('nuevo')}>
                    <i className="pi pi-plus mr-2" />
                    Nuevo
                </button>
            </div>
            {error && !dialog && (
                <div role="alert" className={styles.error}>
                    {error}
                </div>
            )}
            <FinanceTable
                rows={docs}
                columns={[
                    { field: 'nombre', header: 'Nombre' },
                    { field: 'categoria', header: 'Categoría' },
                    { field: 'descripcion', header: 'Descripción' },
                    { field: 'tamano', header: 'Tamaño', body: (r) => (r.tamano / 1024).toFixed(0) + ' KB' },
                    {
                        field: 'id',
                        header: 'Acciones',
                        body: (r) => (
                            <div className={styles.actions}>
                                <PreviewButton url={base + '/' + r.id + '/archivo'} />
                                <a href={base + '/' + r.id + '/archivo'} download={r.nombre}>
                                    Descargar
                                </a>
                                {(!r.compartido || admin) && (
                                    <>
                                        <button type="button" className="p-button p-component p-button-text" onClick={() => open('editar', r)}>
                                            Editar
                                        </button>
                                        <button type="button" className="p-button p-component p-button-text" onClick={() => open('retirar', r)}>
                                            Retirar
                                        </button>
                                    </>
                                )}
                            </div>
                        )
                    }
                ]}
            />
            <Dialog header={dialog === 'nuevo' ? 'Nuevo documento' : dialog === 'editar' ? 'Editar documento' : 'Retirar documento'} visible={!!dialog} onHide={() => setDialog(null)} modal style={{ width: 'min(520px, 95vw)' }}>
                {dialog && (
                    <form className={styles.form} onSubmit={save}>
                        {error && (
                            <div role="alert" className={styles.error}>
                                {error}
                            </div>
                        )}
                        {dialog === 'retirar' ? (
                            <p>¿Retirar {selected?.nombre}?</p>
                        ) : (
                            <>
                                <label>
                                    Nombre
                                    <input name="nombre" maxLength={180} required={dialog === 'editar'} defaultValue={selected?.nombre || ''} />
                                </label>
                                {dialog === 'nuevo' && (
                                    <label>
                                        Categoría
                                        <select name="categoria">
                                            {['CONTRATO', 'CERTIFICADO', 'COMPROBANTE', 'IMAGEN', 'OTRO'].map((c) => (
                                                <option key={c}>{c}</option>
                                            ))}
                                        </select>
                                    </label>
                                )}
                                <label>
                                    Descripción
                                    <input name="descripcion" maxLength={500} defaultValue={selected?.descripcion || ''} />
                                </label>
                                {dialog === 'nuevo' && (
                                    <label>
                                        Archivo PDF o imagen, máximo 5 MB
                                        <input name="archivo" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" required />
                                    </label>
                                )}
                            </>
                        )}
                        <div className={styles.actions}>
                            <button className="p-button p-component" disabled={busy}>
                                {dialog === 'retirar' ? 'Confirmar retiro' : 'Guardar'}
                            </button>
                            <button type="button" className="p-button p-component p-button-text" onClick={() => setDialog(null)}>
                                Cancelar
                            </button>
                        </div>
                    </form>
                )}
            </Dialog>
        </section>
    );
}
