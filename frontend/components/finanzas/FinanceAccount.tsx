'use client';
import { FormEvent, useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Menu } from 'primereact/menu';
import { api, base, money, proof, type Cuenta } from './api';
import { FinanceTable } from './FinanceTable';
import DocumentosVivienda, { PreviewButton } from '../documentos/DocumentosVivienda';
import styles from './Finance.module.css';

export default function FinanceAccount({ unitId, admin = false, onChange }: { unitId: string; admin?: boolean; onChange?: () => void }) {
    const [section, setSection] = useState('obligaciones');
    const [data, setData] = useState<Cuenta>();
    const [error, setError] = useState('');
    const [msg, setMsg] = useState('');
    const [busy, setBusy] = useState(false);
    const [dialog, setDialog] = useState<'pago' | 'acuerdo' | null>(null);
    const [schedule, setSchedule] = useState('');
    const load = async () => {
        setError('');
        try {
            setData(await api<Cuenta>('/unidades/' + unitId + '/cuenta'));
        } catch (e) {
            setError((e as Error).message);
        }
    };
    useEffect(() => {
        setData(undefined);
        setMsg('');
        setDialog(null);
        void load();
    }, [unitId]);
    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setError('');
        setMsg('');
        try {
            if (dialog === 'pago') {
                await api('/unidades/' + unitId + '/pagos', 'POST', {
                    monto: Number(f.get('monto')),
                    metodo: admin ? f.get('metodo') : 'TRANSFERENCIA',
                    referencia: f.get('referencia') || null,
                    ...(await proof(f.get('archivo') as File))
                });
                setMsg(admin ? 'Pago registrado y aplicado.' : 'Comprobante enviado para validación.');
            } else {
                await api('/unidades/' + unitId + '/acuerdos', 'POST', {
                    referencia: f.get('referencia'),
                    inicio: f.get('inicio'),
                    cuotas: Number(f.get('cuotas'))
                });
                setMsg('Acuerdo registrado.');
            }
            setDialog(null);
            await load();
            onChange?.();
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };
    const button = (label: string, action: () => void, disabled = false) => (
        <button type="button" className="p-button p-component p-button-sm" onClick={action} disabled={disabled}>
            {label}
        </button>
    );
    const open = (kind: 'pago' | 'acuerdo') => {
        setError('');
        setMsg('');
        setDialog(kind);
    };
    return (
        <div className={styles.wrap}>
            <div className={styles.header}>
                <h3>Estado de cuenta {data?.codigo}</h3>
                {button('Actualizar', () => void load())}
            </div>
            {error && !dialog && (
                <div role="alert" className={styles.error}>
                    {error}
                </div>
            )}
            {msg && (
                <div role="status" className={styles.success}>
                    {msg}
                </div>
            )}
            {!data && !error && <p>Cargando estado de cuenta.</p>}
            {data && (
                <>
                    <div className={styles.metrics}>
                        {(
                            [
                                ['Saldo pendiente', data.saldo],
                                ['Generado', data.generado],
                                ['Mora', data.mora],
                                ['Abonado', data.abonado],
                                ['Saldo a favor', data.credito]
                            ] as const
                        ).map(([label, value]) => (
                            <div className={styles.metric} key={label}>
                                <span>{label}</span>
                                <strong>{money(value)}</strong>
                            </div>
                        ))}
                    </div>
                    {!data.periodoActualGenerado && <div className={styles.notice}>El mes actual aún no tiene expensa generada. No se puede certificar solvencia.</div>}
                    {data.periodoActualGenerado && Number(data.saldo) === 0 && (
                        <div>
                            <a className="p-button p-component" href={base + '/unidades/' + unitId + '/certificado'}>
                                Descargar certificado de estar al día
                            </a>
                        </div>
                    )}
                    {data.avisos.length > 0 && (
                        <div className={styles.notice}>
                            <strong>Vencimientos</strong>
                            <ul>
                                {data.avisos.map((x, i) => (
                                    <li key={i}>{x}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                    <div className={styles.accountNavigation}>
                        <Menu model={[
                            { label: 'Obligaciones', icon: 'pi pi-list', command: () => setSection('obligaciones') },
                            { label: 'Pagos', icon: 'pi pi-credit-card', command: () => setSection('pagos') },
                            ...(admin || data.acuerdos.length > 0 ? [{ label: 'Acuerdos de pago', icon: 'pi pi-file', command: () => setSection('acuerdos') }] : []),
                            ...(admin ? [{ label: 'Documentos', icon: 'pi pi-folder', command: () => setSection('documentos') }] : [])
                        ]} />
                        <div className={styles.records}>
                        {section === 'obligaciones' && <>
                            <h3>Obligaciones</h3>
                            <FinanceTable
                                rows={data.cargos}
                                empty="No existen obligaciones registradas."
                                columns={[
                                    { field: 'mes', header: 'Período' },
                                    { field: 'concepto', header: 'Concepto' },
                                    { field: 'vence', header: 'Vence' },
                                    ...(['monto', 'mora', 'abonado', 'saldo'] as const).map((field, i) => ({ field, header: ['Valor', 'Mora', 'Abonado', 'Saldo'][i], body: (r: any) => money(r[field]) }))
                                ]}
                            />
                        </>}
                        {section === 'pagos' && <>
                            <div className={styles.header}>
                                <h3>Historial de pagos</h3>
                                {button(admin ? 'Nuevo pago' : 'Enviar comprobante', () => open('pago'))}
                            </div>
                            <FinanceTable
                                rows={data.pagos}
                                empty="No hay pagos registrados."
                                columns={[
                                    { field: 'fecha', header: 'Fecha' },
                                    { field: 'metodo', header: 'Método' },
                                    { field: 'monto', header: 'Valor', body: (r) => money(r.monto) },
                                    { field: 'disponible', header: 'Crédito', body: (r) => money(r.disponible) },
                                    {
                                        field: 'situacion',
                                        header: 'Estado',
                                        body: (r) => (
                                            <>
                                                <span className={styles.status}>{r.situacion}</span>
                                                {r.motivo && <div>{r.motivo}</div>}
                                            </>
                                        )
                                    },
                                    {
                                        field: 'id',
                                        header: 'Documentos',
                                        body: (r) => (
                                            <div className={styles.actions}>
                                                {r.recibo && <a href={base + '/pagos/' + r.id + '/recibo'}>{r.recibo}</a>}
                                                {r.comprobante && <PreviewButton url={base + '/pagos/' + r.id + '/comprobante'} label="Ver comprobante" />}
                                            </div>
                                        )
                                    }
                                ]}
                            />
                        </>}
                        {section === 'acuerdos' && (admin || data.acuerdos.length > 0) && (
                            <>
                                <div className={styles.header}>
                                    <h3>Acuerdos de pago</h3>
                                    {admin && button('Nuevo acuerdo', () => open('acuerdo'), Number(data.saldo) <= 0)}
                                </div>
                                <FinanceTable
                                    rows={data.acuerdos}
                                    empty="No hay acuerdos registrados."
                                    columns={[
                                        { field: 'referencia', header: 'Referencia' },
                                        { field: 'saldoInicial', header: 'Saldo acordado', body: (r) => money(r.saldoInicial) },
                                        { field: 'situacion', header: 'Estado' },
                                        { field: 'id', header: 'Cronograma', body: (r) => button('Ver cuotas', () => setSchedule(r.id)) }
                                    ]}
                                />
                            </>
                        )}
                        {admin && section === 'documentos' && (
                            <>
                                <DocumentosVivienda key={unitId} unidadId={unitId} admin />
                            </>
                        )}
                        </div>
                    </div>
                </>
            )}
            <Dialog header={dialog === 'pago' ? (admin ? 'Nuevo pago' : 'Enviar comprobante de pago') : 'Nuevo acuerdo de pago'} visible={!!dialog} onHide={() => setDialog(null)} modal style={{ width: 'min(520px, 95vw)' }}>
                {dialog && (
                    <form className={styles.form} onSubmit={submit}>
                        {error && (
                            <div role="alert" className={styles.error}>
                                {error}
                            </div>
                        )}
                        {dialog === 'pago' ? (
                            <>
                                <label>
                                    Valor (USD)
                                    <input name="monto" type="number" min=".01" step=".01" required />
                                </label>
                                {admin && (
                                    <label>
                                        Método
                                        <select name="metodo">
                                            <option>TRANSFERENCIA</option>
                                            <option>EFECTIVO</option>
                                            <option>DEPOSITO</option>
                                            <option>CHEQUE</option>
                                        </select>
                                    </label>
                                )}
                                <label>
                                    Referencia bancaria
                                    <input name="referencia" maxLength={100} required={!admin} />
                                </label>
                                <label>
                                    Comprobante (PDF, PNG, JPG; máx. 2 MB)
                                    <input name="archivo" type="file" accept=".pdf,.png,.jpg,.jpeg" required={!admin} />
                                </label>
                            </>
                        ) : (
                            <>
                                <label>
                                    Documento / referencia
                                    <input name="referencia" maxLength={180} required />
                                </label>
                                <label>
                                    Primer vencimiento
                                    <input name="inicio" type="date" required />
                                </label>
                                <label>
                                    Número de cuotas mensuales
                                    <input name="cuotas" type="number" min="1" max="60" defaultValue="3" required />
                                </label>
                            </>
                        )}
                        <div className={styles.actions}>
                            <button className="p-button p-component" disabled={busy}>
                                Guardar
                            </button>
                            <button type="button" className="p-button p-component p-button-text" onClick={() => setDialog(null)}>
                                Cancelar
                            </button>
                        </div>
                    </form>
                )}
            </Dialog>
            <Dialog header="Cronograma de cuotas" visible={!!schedule} onHide={() => setSchedule('')} modal style={{ width: 'min(680px, 95vw)' }}>
                <FinanceTable
                    rows={data?.acuerdos.find((a) => a.id === schedule)?.cronograma || []}
                    columns={[
                        { field: 'vencimiento', header: 'Vencimiento' },
                        { field: 'monto', header: 'Cuota', body: (r) => money(r.monto) },
                        { field: 'cubierto', header: 'Cubierto', body: (r) => money(r.cubierto) },
                        { field: 'estado', header: 'Estado' }
                    ]}
                />
            </Dialog>
        </div>
    );
}
